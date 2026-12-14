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
export type Fields = Record<string, unknown>;
export type Snapshot = { code: string; fields: Fields };
const ids = ["name", "type", ...keys.map((k) => roles[k][2])];

export async function registerSettings({ settings }: RNPlugin) {
	await settings.registerBooleanSetting({
		id: "enabled",
		title: "Apply my theme",
		description:
			"Turn off to restore RemNote colors. Run “Build a Theme” from the command menu for the visual editor.",
		defaultValue: true,
	});
	await settings.registerDropdownSetting({
		id: "type",
		title: "Apply in",
		description:
			"Choose the RemNote appearance to customize. The other appearance stays unchanged.",
		defaultValue: "studio",
		options: ["studio", "light", "dark"].map((value, i) => ({
			key: ["studio", "0", "1"][i],
			value,
			label: ["Follow editor", "Light mode", "Dark mode"][i],
		})),
	});
	await settings.registerStringSetting({
		id: "name",
		title: "Theme name",
		description:
			"Optional name for sharing. A visual edit saves the current settings as a starting point.",
		defaultValue: "",
	});
	for (const key of keys) {
		const [title, description, id] = roles[key];
		await settings.registerStringSetting({
			id,
			title,
			description: description + ". Enter hex, like #6548D8. Clear to use the saved palette.",
			defaultValue: "",
		});
	}
}
export async function readFields({ settings }: RNPlugin): Promise<Fields> {
	return Object.fromEntries(
		await Promise.all(
			ids.map(async (id) => {
				const value = await settings.getSetting(id);
				if (id === "type")
					return [id, value === "light" || value === "dark" ? value : "studio"];
				return [id, id === "name" ? cleanName(value) : (hex(value) ?? "")];
			}),
		),
	);
}
export function migrate(fields: Fields): Theme | undefined {
	// Version 0.4 used a dark default palette, even when targeting light mode.
	if (
		!ids.some(
			(id) => id !== "study-card" && fields[id] && (id !== "type" || fields[id] !== "studio"),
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
	const fields = await readFields(plugin);
	const old = migrate(fields);
	const snapshot = { code: encode(old ?? presets[isDark ? 1 : 0]), fields };
	if (old && (await plugin.storage.getSynced(backupKey)) == null) {
		await plugin.storage.setSynced(backupKey, snapshot.code);
	}
	await plugin.storage.setSynced(storageKey, snapshot);
}
export async function backup(plugin: RNPlugin) {
	const code = await plugin.storage.getSynced(backupKey);
	return code == null ? undefined : decode(code);
}
// The SDK has no setting setter. Values present at the last studio save have
// already been folded into that palette. Only subsequent edits override it.
// Once a user changes a field, they can also change it back to its old value.
// Drop its baseline so returning to that value is treated as an explicit edit.
export function releaseEdits(snapshot: Snapshot, before: Fields, after: Fields): Snapshot {
	const edited = ids.filter(
		(id) =>
			before[id] !== after[id] &&
			snapshot.fields[id] &&
			(id !== "type" || snapshot.fields[id] !== "studio") &&
			snapshot.fields[id] !== after[id],
	);
	if (!edited.length) return snapshot;
	const fields = { ...snapshot.fields };
	for (const id of edited) delete fields[id];
	return { ...snapshot, fields };
}
export function resolveTheme(snapshot: Snapshot, fields: Fields): Theme {
	const base = decode(snapshot.code);
	const changed = (id: string) => (fields[id] !== snapshot.fields[id] ? fields[id] : undefined);
	const mode = changed("type");
	return {
		name: cleanName(changed("name")) || base.name,
		mode: mode === "dark" || mode === "light" ? mode : base.mode,
		colors: palette((k) => hex(changed(roles[k][2])) ?? base.colors[k]),
	};
}
export async function readTheme(plugin: RNPlugin) {
	const [snapshot, fields] = await Promise.all([
		plugin.storage.getSynced<Snapshot>(storageKey),
		readFields(plugin),
	]);
	if (!snapshot) throw new Error("Theme storage is unavailable.");
	return { theme: resolveTheme(snapshot, fields), fields };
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
