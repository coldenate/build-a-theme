import type { RNPlugin } from "@remnote/plugin-sdk";
import {
	cleanName,
	decode,
	encode,
	hex,
	keys,
	palette,
	presets,
	roles,
	type Theme,
} from "./theme.ts";

export const storageKey = "build-a-theme/v1";
const backupKey = "build-a-theme/upgrade";
type Fields = Record<string, unknown>;
type Snapshot = { code: string };
const ids = ["name", "type", ...keys.filter((k) => k !== "card").map((k) => roles[k][2])];

export const launcherId = "open-visual-configurator";

export async function registerSettings({ settings }: RNPlugin) {
	await settings.registerBooleanSetting({
		id: launcherId,
		title: "Build a Theme configurator",
		description: "Open visual configurator",
		defaultValue: false,
	});
	await settings.registerBooleanSetting({
		id: "enabled",
		title: "Apply my theme",
		description:
			"Turn off to restore RemNote colors. Run “Build a Theme” from the command menu for the visual editor.",
		defaultValue: true,
	});
}

async function readLegacyFields({ settings }: RNPlugin): Promise<Fields> {
	// RemNote only returns saved 0.4 values for registered IDs. Blank defaults
	// distinguish a fresh install from an existing palette. Hide these rows in launcher.css.
	await Promise.all(
		ids.map((id) =>
			settings.registerStringSetting({
				id,
				title: "Build a Theme legacy · " + id,
				defaultValue: "",
			}),
		),
	);
	return Object.fromEntries(
		await Promise.all(
			ids.map(async (id) => {
				const value = await settings.getSetting(id);
				if (id === "type") return [id, value === "light" || value === "dark" ? value : ""];
				return [id, id === "name" ? cleanName(value) : (hex(value) ?? "")];
			}),
		),
	);
}
export function migrate(fields: Fields): Theme | undefined {
	// Version 0.4 used a dark default palette, even when targeting light mode.
	if (
		!ids.some((id) =>
			id === "type" ? fields.type === "light" || fields.type === "dark" : fields[id],
		)
	)
		return;
	return {
		name: cleanName(fields.name) || "My theme",
		mode: fields.type === "dark" ? "dark" : "light",
		colors: palette((k) => hex(fields[k === "card" ? "base" : roles[k][2]]) ?? roles[k][3]),
	};
}
export async function initialize(plugin: RNPlugin, isDark = false) {
	await plugin.app.waitForInitialSync();
	if ((await plugin.storage.getSynced(storageKey)) != null) return;
	// Legacy settings can outlive their original KB. Use them only at first setup.
	const old = migrate(await readLegacyFields(plugin));
	if ((await plugin.storage.getSynced(storageKey)) != null) return;
	const snapshot = { code: encode(old ?? presets[isDark ? 1 : 0]) };
	if (old && (await plugin.storage.getSynced(backupKey)) == null) {
		await plugin.storage.setSynced(backupKey, snapshot.code);
	}
	await plugin.storage.setSynced(storageKey, snapshot);
}
export async function backup(plugin: RNPlugin) {
	const code = await plugin.storage.getSynced(backupKey);
	return code == null ? undefined : decode(code);
}

export async function readTheme(plugin: RNPlugin) {
	const snapshot = await plugin.storage.getSynced<Snapshot>(storageKey);
	if (!snapshot) throw new Error("Theme storage is unavailable.");
	return decode(snapshot.code);
}

// Coalesce fast drags while preserving write order across slow SDK calls.
export function writer<T>(
	save: (value: T) => Promise<void>,
	status: (state: "saving" | "saved" | "error") => void,
) {
	let pending: T | undefined;
	let running = false;
	return async (value: T) => {
		pending = value;
		status("saving");
		if (running) return;
		running = true;
		while (pending !== undefined) {
			const current = pending;
			pending = undefined;
			try {
				await save(current);
				if (pending === undefined) status("saved");
			} catch {
				if (pending === undefined) status("error");
			}
		}
		running = false;
	};
}
