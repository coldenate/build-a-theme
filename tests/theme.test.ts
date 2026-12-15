import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import {
	cleanName,
	contrast,
	decode,
	encode,
	hex,
	keys,
	presets,
	renderCSS,
	roles,
	sample,
	variables,
} from "../src/theme.ts";
import { backup, initialize, migrate, readTheme, storageKey, writer } from "../src/settings.ts";

const css = readFileSync(new URL("../src/theme.css", import.meta.url), "utf8");

test("hex fields accept short and long RGB only", () => {
	assert.equal(hex(" #fF0 "), "#ffff00");
	assert.equal(hex("A1b2c3"), "#a1b2c3");
	for (const bad of [
		undefined,
		null,
		{},
		1,
		"",
		"##abc",
		"red",
		"ffff",
		"00000000",
		"rgb(1,2,3)",
		"123456; }",
		"url(abc)",
	])
		assert.equal(hex(bad), undefined);
});

test("all presets round trip with readable text and accent labels", () => {
	assert.equal(new Set(keys.map((k) => roles[k][2])).size, keys.length);
	for (const theme of presets) {
		assert.deepEqual(decode(encode(theme)), theme);
		const c = theme.colors;
		for (const bg of [c.page, c.panel, c.card, c.sidebar, c.inset, c.hover]) {
			assert(contrast(c.text, bg) >= 4.5);
		}
		assert(contrast(c.accent, c.page) >= 4.5);
		assert(contrast(c.accent, variables(c)["--bat-on-accent"]) >= 4.5);
	}
	assert.equal(contrast("#000000", "#ffffff"), 21);
	assert.equal(contrast("#cccccc", "#cccccc"), 1);
});

test("codes preserve Unicode names, including punctuation, and strip unsafe control characters", () => {
	const theme = { ...presets[0], name: "A.B / 100% 🧡 笔记" };
	assert.deepEqual(decode(" " + encode(theme) + "\n"), theme);
	assert.equal(cleanName("  Hi\u0000\u202e\ud800 "), "Hi");
	assert.equal(decode(encode({ ...theme, name: "🍇".repeat(100) })).name, "🍇".repeat(48));
});

test("a known BAT1 fixture locks color order", () => {
	const code =
		"BAT1.light.fffffff3f3fbecebf6ffffffdcdceae6e6f525263e56597273758d6548d8ffffffa2a4b9b6b6cfcb415de87f39ffd35c17845f4793f39965e8e760a3.Iris";
	assert.equal(encode(presets[0]), code);
	assert.equal(decode(code).colors.scroll, "#b6b6cf");
});

test("malformed codes and unsupported versions fail closed", () => {
	const code = encode(presets[0]);
	for (const bad of [
		null,
		undefined,
		42,
		{},
		[],
		code.repeat(10),
		code.replace("BAT1", "BAT2"),
		code.replace("light", "red"),
		code.replace("fff", "xxx"),
		code.slice(0, -5),
		code + "%",
		code + "%00",
		code + "%ef",
		code + "\udfff",
		code + ".blah".repeat(50),
		"{}",
	])
		assert.throws(() => decode(bad), /BAT1/);
});

test("only a validated mode and colors enter CSS, every color is referenced", () => {
	for (const p of presets) {
		const result = renderCSS(css, { ...p, name: "</style><script>bad" });
		assert(
			!/script|bat-mode|\/\* palette \*\/|undefined|!important|@import|url\(/.test(result),
		);
		assert(result.includes("body." + p.mode));
		assert(!result.includes("body." + (p.mode === "dark" ? "light" : "dark")));
		for (const k of keys) {
			assert(result.includes("--bat-" + k + ":" + p.colors[k]));
			assert(result.includes("var(--bat-" + k + ")"), k);
		}
		assert.throws(() => renderCSS(css, { ...p, mode: "dark,body" }));
		assert.throws(() => renderCSS(css, { ...p, colors: { ...p.colors, page: "#fff;}body{" } }));
	}
});

test("migrate old IDs, preserve mode, default missing or invalid values", () => {
	assert.equal(migrate({ type: "studio", name: "" }), undefined);
	const old = migrate({
		name: "My Theme",
		type: "dark",
		base: "123",
		mantle: "ABCDEF",
		text: "#zzz",
		mauve: "789",
		peach: "456",
		"accent-color": "ff00ff",
		overlay2: "999",
	});
	assert.equal(old.mode, "dark");
	assert.equal(old.colors.card, "#112233");
	assert.equal(old.colors.page, "#112233");
	assert.equal(old.colors.sidebar, "#abcdef");
	assert.equal(old.colors.text, "#cdd6f4");
	assert.equal(old.colors.purple, "#778899");
	assert.equal(old.colors.orange, "#445566");
	assert.equal(old.colors.scroll, "#999999");
	assert.equal(old.colors.accent, "#ff00ff");
	assert.equal(migrate({ text: "fff" }).mode, "light");
});

test("a saved 1.0 palette ignores legacy settings, even from a different KB", async () => {
	const plugin = mock({ name: "Previous", type: "dark", base: "abc" });
	await plugin.storage.setSynced(storageKey, { code: encode(presets[2]), fields: {} });
	plugin.settings.registerStringSetting = async () =>
		assert.fail("legacy controls registered again");
	await initialize(plugin);
	assert.deepEqual(await readTheme(plugin), presets[2]);
	assert.equal(await backup(plugin), undefined);
});

function mock(fields: Record<string, string>) {
	const store = new Map();
	let synced = false;
	const registered = new Set<string>();
	return {
		app: {
			waitForInitialSync: async () => {
				synced = true;
			},
		},
		settings: {
			registerStringSetting: async ({
				id,
				defaultValue,
			}: {
				id: string;
				defaultValue: string;
			}) => {
				assert.equal(defaultValue, "");
				registered.add(id);
			},
			getSetting: async (id: string) => {
				assert(synced);
				assert(registered.has(id));
				return fields[id];
			},
		},
		storage: {
			getSynced: async (key: string) => store.get(key),
			setSynced: async (key: string, value: unknown) => {
				store.set(key, value);
			},
		},
	};
}
test("upgrade runs once, preserves the original palette and leaves original settings untouched", async () => {
	const fields = { base: "abc", type: "dark" };
	const plugin = mock(fields);
	await initialize(plugin);
	const theme = await readTheme(plugin);
	assert.deepEqual(theme, migrate(fields));
	await plugin.storage.setSynced(storageKey, { code: encode(presets[2]) });
	await initialize(plugin);
	assert.deepEqual(await readTheme(plugin), presets[2]);
	assert.deepEqual(await backup(plugin), theme);
	assert.deepEqual(fields, { base: "abc", type: "dark" });
});

test("a fresh install starts in the current appearance without a legacy backup", async () => {
	for (const dark of [true, false]) {
		const plugin = mock({});
		await initialize(plugin, dark);
		assert.equal((await readTheme(plugin)).mode, dark ? "dark" : "light");
		assert.equal(await backup(plugin), undefined);
	}
});

test("slow saves coalesce pending edits in order and failures allow retries", async () => {
	const writes: number[] = [];
	const states: string[] = [];
	const gate = Promise.withResolvers<void>();
	const write = writer<number>(
		async (n) => {
			writes.push(n);
			await gate.promise;
			if (n === 4) throw Error();
		},
		(s) => states.push(s),
	);
	const first = write(1);
	void write(2);
	void write(3);
	gate.resolve();
	await first;
	assert.deepEqual(writes, [1, 3]);
	assert.equal(states.at(-1), "saved");
	await write(4);
	assert.equal(states.at(-1), "error");
	await write(5);
	assert.equal(states.at(-1), "saved");
});

test("contrast samples match printed text and tinted backgrounds", () => {
	const colors = { ...presets[0].colors, yellow: "#000000" };
	assert.equal(sample(colors, "yellow").background, "#858585");
	assert.equal(sample(colors, "card").background, colors.card);
	assert.equal(sample(colors, "accent").color, colors.accent);
});

test("an SDK read failure cannot replace a saved palette with defaults", async () => {
	const plugin = mock({});
	plugin.settings.getSetting = async () => {
		throw new Error("Cannot read properties of undefined (reading 'defaultValue')");
	};
	await assert.rejects(initialize(plugin), /defaultValue/);
	assert.equal(await plugin.storage.getSynced(storageKey), undefined);
	assert.equal(await backup(plugin), undefined);
});
