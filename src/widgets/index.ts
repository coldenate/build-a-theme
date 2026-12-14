import { declareIndexPlugin, WidgetLocation, type ReactRNPlugin } from "@remnote/plugin-sdk";
import {
	initialize,
	readFields,
	registerSettings,
	releaseEdits,
	resolveTheme,
	storageKey,
	writer,
	type Fields,
	type Snapshot,
} from "../settings.ts";
import { renderCSS } from "../theme.ts";
import template from "../theme.css";

const cssId = "customTheme";
let stop: (() => Promise<void>) | undefined;

async function activate(plugin: ReactRNPlugin) {
	await registerSettings(plugin);
	await plugin.app.registerWidget("studio", WidgetLocation.Popup, {
		dimensions: { width: "min(980px, 96vw)", height: "auto" },
	});
	const initializeTheme = () => initialize(plugin, document.body.classList.contains("dark"));
	const report = () =>
		plugin.app.toast("Could not apply your theme. Try Reload Theme after sync.");
	let active = true;
	let previous: string | undefined;
	let fields: Fields | undefined;
	let enabled = true;
	let snapshot: Snapshot | undefined;

	const publish = writer<string>(
		async (css) => {
			if (previous === css) return;
			await plugin.app.registerCSS(cssId, css);
			previous = css;
		},
		(state) => {
			if (state === "error") void report();
		},
	);

	function apply() {
		if (!active) return;
		if (!enabled) return publish("");
		if (fields && snapshot) return publish(renderCSS(template, resolveTheme(snapshot, fields)));
	}
	async function reload() {
		try {
			await initializeTheme();
			fields = await readFields(plugin);
			enabled = (await plugin.settings.getSetting("enabled")) !== false;
			snapshot = await plugin.storage.getSynced<Snapshot>(storageKey);
			previous = undefined;
			await apply();
		} catch {
			await report();
		}
	}
	await plugin.app.registerCommand({ id: "reload-theme", name: "Reload Theme", action: reload });
	try {
		await initializeTheme();
	} catch {
		await report();
	}
	// Separate subscriptions keep a color drag to one storage read per update.
	const settings = plugin.track(async (source) => {
		try {
			enabled = (await source.settings.getSetting("enabled")) !== false;
			const before = fields;
			fields = await readFields(source);
			if (before && snapshot) {
				const next = releaseEdits(snapshot, before, fields);
				if (next !== snapshot) await plugin.storage.setSynced(storageKey, next);
			}
			await apply();
		} catch {
			await report();
		}
	});
	const storage = plugin.track(async (source) => {
		try {
			snapshot = await source.storage.getSynced<Snapshot>(storageKey);
			await apply();
		} catch {
			await report();
		}
	});
	stop = () => {
		active = false;
		settings();
		storage();
		return publish("");
	};
	await plugin.app.registerCommand({
		id: "build-a-theme",
		name: "Build a Theme",
		description: "Choose colors in a visual preview, import or share a theme.",
		action: () => plugin.widget.openPopup("studio", undefined, false),
	});
}

async function deactivate() {
	await stop?.();
}
declareIndexPlugin(activate, deactivate);
