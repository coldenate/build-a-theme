import { declareIndexPlugin, WidgetLocation, type ReactRNPlugin } from "@remnote/plugin-sdk";
import { initialize, launcherId, readTheme, registerSettings, writer } from "../settings.ts";
import { renderCSS, type Theme } from "../theme.ts";
import launcherCSS from "../launcher.css";
import template from "../theme.css";

const cssId = "customTheme";
let stop: (() => Promise<void>) | undefined;

async function activate(plugin: ReactRNPlugin) {
	await registerSettings(plugin);
	await plugin.app.registerCSS("studio-launcher", launcherCSS);
	await plugin.app.registerWidget("studio", WidgetLocation.Popup, {
		dimensions: { width: "min(980px, 96vw)", height: "auto" },
	});
	const initializeTheme = () => initialize(plugin, document.body.classList.contains("dark"));
	const report = () =>
		plugin.app.toast("Could not apply your theme. Try Reload Theme after sync.");
	let active = true;
	let previous: string | undefined;
	let enabled = false;
	let theme: Theme | undefined;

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
		if (theme) return publish(renderCSS(template, theme));
	}
	async function reload() {
		try {
			await initializeTheme();
			enabled = (await plugin.settings.getSetting("enabled")) !== false;
			theme = await readTheme(plugin);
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
	const openStudio = () => plugin.widget.openPopup("studio", undefined, false);
	// Both edges represent clicks. The initial synced value only establishes a baseline.
	let lastLaunch: boolean | undefined;
	const launcher = plugin.track(async (source) => {
		const value = (await source.settings.getSetting(launcherId)) === true;
		const changed = lastLaunch !== undefined && lastLaunch !== value;
		lastLaunch = value;
		if (active && changed) await openStudio();
	});
	// Separate subscriptions keep a color drag to one storage read per update.
	const settings = plugin.track(async (source) => {
		try {
			enabled = (await source.settings.getSetting("enabled")) !== false;
			await apply();
		} catch {
			await report();
		}
	});
	const storage = plugin.track(async (source) => {
		try {
			theme = await readTheme(source);
			await apply();
		} catch {
			await report();
		}
	});
	stop = async () => {
		active = false;
		launcher();
		settings();
		storage();
		await Promise.all([publish(""), plugin.app.registerCSS("studio-launcher", "")]);
	};
	await plugin.app.registerCommand({
		id: "build-a-theme",
		name: "Build a Theme",
		description: "Choose colors in a visual preview, import or share a theme.",
		action: openStudio,
	});
}

async function deactivate() {
	await stop?.();
}
declareIndexPlugin(activate, deactivate);
