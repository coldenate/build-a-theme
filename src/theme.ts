// The order is part of the BAT1 wire format. Append only with a version bump.
// Each role keeps its original setting ID so upgrades can still read saved values.
export const roles = {
	page: ["Page", "Document and workspace background", "base", "#1e1e2e"],
	sidebar: ["Sidebar", "Navigation and secondary panels", "mantle", "#181825"],
	inset: ["Inset", "Search fields and recessed areas", "crust", "#11111b"],
	panel: ["Panel", "Menus and elevated surfaces", "surface0", "#313244"],
	border: ["Border", "Dividers and outlines", "surface1", "#45475a"],
	hover: ["Hover", "Items under the pointer", "surface2", "#585b70"],
	text: ["Text", "Titles and body text", "text", "#cdd6f4"],
	muted: ["Secondary text", "Breadcrumbs and labels", "subtext1", "#bac2de"],
	hint: ["Hint", "Icons, hints and timestamps", "subtext0", "#a6adc8"],
	accent: ["Accent", "Links, actions and progress", "accent-color", "#89b4fa"],
	card: ["Study card", "Beautiful Queue card surface", "study-card", "#1e1e2e"],
	disabled: ["Disabled", "Inactive controls and labels", "overlay0", "#6c7086"],
	scroll: ["Scrollbar", "Scrollbar handles", "overlay2", "#9399b2"],
	red: ["Red", "Red highlights and negative feedback", "red", "#f38ba8"],
	orange: ["Orange", "Orange highlights", "peach", "#fab387"],
	yellow: ["Yellow", "Yellow highlights and warnings", "yellow", "#f9e2af"],
	green: ["Green", "Green highlights and positive feedback", "green", "#a6e3a1"],
	blue: ["Blue", "Blue highlights", "blue", "#89b4fa"],
	purple: ["Purple", "Purple highlights", "mauve", "#cba6f7"],
	pink: ["Pink", "Pink highlights", "pink", "#f5c2e7"],
} as const;
export type Role = keyof typeof roles;
export const keys = Object.keys(roles) as Role[];
export type Colors = Record<Role, string>;
export type Theme = { name: string; mode: "light" | "dark"; colors: Colors };

export function palette(get: (k: Role, index: number) => string): Colors {
	return Object.fromEntries(keys.map((k, i) => [k, get(k, i)])) as Colors;
}
function preset(name: string, mode: Theme["mode"], hexes: string): Theme {
	const values = hexes.split(" ");
	return { name, mode, colors: palette((_, i) => "#" + values[i]) };
}
export const presets = [
	preset(
		"Iris",
		"light",
		"ffffff f3f3fb ecebf6 ffffff dcdcea e6e6f5 25263e 565972 73758d 6548d8 ffffff a2a4b9 b6b6cf cb415d e87f39 ffd35c 17845f 4793f3 9965e8 e760a3",
	),
	preset(
		"Midnight",
		"dark",
		"171a29 10131f 0b0e19 232739 383e54 303750 f3f4ff c2c7df 969ebc a99bff 22273c 717891 737e9c ff8494 ffa064 ffd479 5cd6a2 7abaff af99ff ff97cc",
	),
	preset(
		"Field notes",
		"light",
		"fffdf5 f2f1e5 e9e9d9 fffffa dcdccd e8ecdb 253935 536458 6e7868 126958 fffffa 989e8f a4af99 c84847 da772e f9cb47 388057 408abb 9164b4 d86686",
	),
	preset(
		"Ember",
		"dark",
		"241e21 1c171a 171215 342c31 52464c 43373e fff5ec d7c5c0 b29c99 ffab79 372a2b 897b78 997f77 ff8083 ffa268 ffdc7c 86d6ac 92bcff d8acfe ffaabe",
	),
];
export function hex(value: unknown): string | undefined {
	if (typeof value !== "string") return;
	const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
	if (!match) return;
	const raw = match[1].toLowerCase();
	return "#" + (raw.length === 3 ? raw.replace(/./g, "$&$&") : raw);
}
export function cleanName(value: unknown) {
	return typeof value === "string"
		? Array.from(
				value
					.replace(
						/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/gu,
						"",
					)
					.trim(),
			)
				.slice(0, 48)
				.join("")
				.trimEnd()
		: "";
}
export function encode(theme: Theme) {
	const name = cleanName(theme.name) || "My theme";
	return [
		"BAT1",
		theme.mode,
		keys.map((k) => theme.colors[k].slice(1)).join(""),
		encodeURIComponent(name),
	].join(".");
}
export function decode(input: unknown): Theme {
	const error = new Error("Paste a complete BAT1 code from Build a Theme.");
	if (typeof input !== "string" || input.length > 1024) throw error;
	const match = /^BAT1\.(light|dark)\.([a-fA-F0-9]+)\.(.+)$/.exec(input.trim());
	if (!match || match[2].length !== 6 * keys.length) throw error;
	let name;
	try {
		name = decodeURIComponent(match[3]);
	} catch {
		throw error;
	}
	if (!name || cleanName(name) !== name) throw error;
	const colors = palette((_, i) => "#" + match[2].slice(i * 6, i * 6 + 6).toLowerCase());
	return { name, mode: match[1] as Theme["mode"], colors };
}
export function contrast(a: string, b: string) {
	const luminance = (color: string) => {
		const [r, g, b] = [1, 3, 5]
			.map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
			.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
		return r * 0.2126 + g * 0.7152 + b * 0.0722;
	};
	const x = luminance(a) + 0.05,
		y = luminance(b) + 0.05;
	return Math.max(x / y, y / x);
}
export function sample(colors: Colors, role: Role) {
	if (["red", "orange", "yellow", "green", "blue", "purple", "pink"].includes(role)) {
		// Composite the same translucent sRGB wash used by the note highlights.
		const opacity = role === "yellow" ? 0.48 : 0.36;
		const background =
			"#" +
			[1, 3, 5]
				.map((i) => {
					const base = parseInt(colors.page.slice(i, i + 2), 16);
					const tint = parseInt(colors[role].slice(i, i + 2), 16);
					return Math.round(base * (1 - opacity) + tint * opacity)
						.toString(16)
						.padStart(2, "0");
				})
				.join("");
		return { color: colors.text, background, label: "Text on " + role + " highlight" };
	}
	if (["page", "panel", "card", "sidebar", "hover", "inset"].includes(role)) {
		return {
			color: colors.text,
			background: colors[role],
			label: "Text on " + roles[role][0].toLowerCase(),
		};
	}
	return { color: colors[role], background: colors.page, label: roles[role][0] + " on page" };
}
export function variables(colors: Colors) {
	return {
		...Object.fromEntries(keys.map((k) => ["--bat-" + k, colors[k]])),
		"--bat-on-accent":
			contrast(colors.accent, "#ffffff") > contrast(colors.accent, "#000000")
				? "#ffffff"
				: "#000000",
	};
}
export function renderCSS(template: string, theme: Theme) {
	// Never interpolate names, storage fields or free-form setting values.
	if (
		!["light", "dark"].includes(theme.mode) ||
		keys.some((k) => !/^#[0-9a-f]{6}$/i.test(theme.colors[k]))
	)
		throw new Error("Invalid palette");
	// RemNote's utility classes use space-separated RGB channels for opacity.
	const channels = (hex: string) =>
		hex
			.slice(1)
			.match(/../g)!
			.map((pair) => parseInt(pair, 16))
			.join(" ");
	const values = Object.entries({
		...variables(theme.colors),
		"--bat-sidebar-rgb": channels(theme.colors.sidebar),
		"--bat-muted-rgb": channels(theme.colors.muted),
	})
		.map(([key, value]) => key + ":" + value + ";")
		.join("");
	return template.replaceAll("bat-mode", theme.mode).replace("/* palette */", values);
}
