import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { unzipSync } from "fflate";
import { extname } from "node:path";

const files = unzipSync(readFileSync("PluginZip.zip"));
const manifest = JSON.parse(new TextDecoder().decode(files["manifest.json"]));
assert.equal(manifest.id, "omnitheme");
assert.deepEqual(manifest.requiredScopes, [
	{ type: "DescendantsOfName", remName: "Build a Theme (omnitheme)", level: "Read" },
]);
for (const name of [
	"index.js",
	"studio.js",
	"index-sandbox.js",
	"studio-sandbox.js",
	"README.md",
	"docs/development.md",
	"docs/changelog.md",
	"docs/editor.png",
	"docs/queue.png",
	"docs/search.png",
	"theme.css",
	"App.css",
	"index.html",
	"logo.png",
]) {
	assert(files[name]?.length, "Missing archive entry " + name);
}
assert(!Object.keys(files).some((name) => /demo|tests|\.tsx?$|\.less$/.test(name)));
files["host.html"] = readFileSync("tests/host.html");
const types = {
	".html": "text/html",
	".js": "text/javascript",
	".json": "application/json",
	".css": "text/css",
};
const browser = await chromium.launch({
	executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
});
const page = await browser.newPage({ viewport: { width: 980, height: 700 } });
page.setDefaultTimeout(4500);
const errors = [];
page.on("pageerror", (error) => {
	errors.push(error.message);
	console.error(error.message);
});
await page.route("**/*", (route) => {
	const url = new URL(route.request().url());
	const name = url.pathname.slice(1);
	if (url.origin !== "https://plugin.test" || !Object.hasOwn(files, name)) return route.abort();
	return route.fulfill({ body: Buffer.from(files[name]), contentType: types[extname(name)] });
});
const ui = page.frameLocator("iframe[name=studio]");
const button = (name) => ui.getByRole("button", { name, exact: true });
const field = (name) => ui.getByLabel(name, { exact: true });
const css = (part) =>
	page.waitForFunction(
		(part) => document.querySelector("#theme").textContent.includes(part),
		part,
	);
const open = async () => {
	await page.evaluate(() => command("build-a-theme"));
	await button("Done").waitFor();
};
const start = async (query = "") => {
	await page.goto("https://plugin.test/host.html" + query);
	await page.waitForFunction(() => listeners.has("setting.changed:enabled"));
};
try {
	await start();
	await css("--bat-page:#ffffff");
	// Check host utilities that previously retained stock colors on mobile.
	const mobileColors = await page.evaluate(() => {
		const probe = document.createElement("div");
		probe.hidden = true;
		probe.innerHTML = `
			<div class="table-cell-or-list-container border-gray-30 !bg-gray-5" style="background-color:rgb(var(--rn-colors-gray-5-val));border-style:solid"></div>
			<div class="rn-omnibar__input bg-gray-5"></div>
			<div class="rn-fontsize-medium"><div class="absolute bg-gray-15"></div><div data-test="segmented-picker-0"></div></div>
			<div class="bg-[rgb(60,63,65)]"></div>`;
		document.body.append(probe);
		const [header, search, track, surround] = probe.children;
		const colors = [header, search, track, track.firstElementChild, surround].map(
			(el) => getComputedStyle(el).backgroundColor,
		);
		colors.push(getComputedStyle(header).borderTopColor);
		probe.remove();
		return colors;
	});
	assert.deepEqual(mobileColors, [
		"rgb(243, 243, 251)",
		"rgb(236, 235, 246)",
		"rgb(236, 235, 246)",
		"rgb(255, 255, 255)",
		"rgb(236, 235, 246)",
		"rgb(220, 220, 234)",
	]);
	await page.waitForFunction(() => listeners.has("setting.changed:open-visual-configurator"));
	// Only the two current controls have non-empty defaults.
	assert.deepEqual(
		await page.evaluate(() =>
			Object.keys(settings)
				.filter((id) => settings[id] !== "")
				.sort(),
		),
		["enabled", "open-visual-configurator"],
	);
	assert.equal(await page.locator("iframe[name=studio]").count(), 0);
	for (const value of [true, false]) {
		await page.evaluate((value) => change("open-visual-configurator", value), value);
		await button("Done").click();
		await page.locator("iframe[name=studio]").waitFor({ state: "detached" });
	}
	await page.evaluate(() => change("enabled", false));
	await page.waitForFunction(() => !document.querySelector("#theme").textContent);
	// A RemNote text setting has its input beside the heading, inside a label.
	assert.deepEqual(
		await page.evaluate(() => {
			const row = document.createElement("label");
			row.innerHTML =
				'<div class="rn-settings__setting" data-cy="Build a Theme legacy · base"></div><div><input></div>';
			document.body.append(row);
			const input = row.querySelector("input");
			const hidden = input.getClientRects().length === 0;
			row.firstElementChild.dataset.cy = "Other plugin";
			const otherVisible = input.getClientRects().length > 0;
			row.remove();
			return { hidden, otherVisible };
		}),
		{ hidden: true, otherVisible: true },
	);
	await page.evaluate(() => change("enabled", true));
	await css("--bat-page:#ffffff");
	await open();
	const capture = async (name) => {
		if (process.env.SCREENSHOTS)
			await ui.locator("main").screenshot({ path: "docs/" + name + ".png" });
	};
	await capture("editor");
	const square = ui.locator(".square");
	const rect = await square.boundingBox();
	const mouse = page.mouse;
	await mouse.move(rect.x + 12, rect.y + 15);
	await mouse.down();
	await mouse.move(rect.x + rect.width * 0.58, rect.y + rect.height * 0.42, { steps: 15 });
	await mouse.up();
	const picked = await field("Hex color").inputValue();
	assert.notEqual(picked, "#6548d8");
	await css("--bat-accent:" + picked);
	await square.press("ArrowRight");
	assert.notEqual(await field("Hex color").inputValue(), picked);
	await field("Hue").press("ArrowLeft");
	await css("--bat-accent:" + (await field("Hex color").inputValue()));
	await field("Starting palette").selectOption("original");
	await css("--bat-accent:#6548d8");
	await page.evaluate(() => {
		failSave = true;
	});
	await field("Hex color").fill("#123456");
	await button("Save failed · Retry").waitFor();
	await page.evaluate(() => {
		failSave = false;
	});
	await button("Save failed · Retry").click();
	await css("--bat-accent:#123456");
	await button("Edit Text").first().click();
	await field("Hex color").fill("#124578");
	await css("--bat-text:#124578");
	await button("Undo").click();
	await css("--bat-text:#25263e");
	await button("Redo").click();
	await css("--bat-text:#124578");
	await button("Queue").click();
	await button("Edit Study card").click({ position: { x: 12, y: 12 } });
	await field("Hex color").fill("abc");
	await field("Hex color").press("Enter");
	await css("--bat-card:#aabbcc");
	assert.equal(
		await page.locator(".rn-queue").evaluate((el) => getComputedStyle(el).backgroundColor),
		"rgb(170, 187, 204)",
	);
	await button("Search").click();
	await button("Edit Inset").click();
	await field("Hex color").fill("#fff000");
	await css("--bat-inset:#fff000");
	await button("Share / Import").click();
	await field("Theme name").fill("湖 🌸");
	await field("Theme name").blur();
	const code = await field("Your theme code").inputValue();
	await ui
		.locator("dialog")
		.evaluate(() =>
			Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }),
		);
	await button("Copy code").click();
	await ui.getByText(/Code selected/).waitFor();
	assert.equal(
		await field("Your theme code").evaluate((el) =>
			el.value.slice(el.selectionStart, el.selectionEnd),
		),
		code,
	);
	await field("Paste theme code").fill(code + "%");
	assert(await button("Apply theme").isDisabled());
	await button("Close").click();
	await field("Starting palette").selectOption("1");
	await css("body.dark");
	await ui.getByText(/This theme applies in dark/).waitFor();
	assert.equal(
		await page.locator("#page").evaluate((el) => getComputedStyle(el).backgroundColor),
		"rgb(221, 221, 221)",
	);
	await button("Share / Import").click();
	await field("Paste theme code").fill(code);
	await button("Apply theme").click();
	await css("--bat-text:#124578");
	await button("Done").click();
	await page.locator("iframe[name=studio]").waitFor({ state: "detached" });
	await open();
	await button("Share / Import").click();
	assert.equal(await field("Your theme code").inputValue(), code);
	await button("Close").click();
	for (const width of [980, 810, 760, 570, 390, 320, 290]) {
		await page.setViewportSize({ width, height: 700 });
		for (const name of [
			"Queue",
			"Search",
			"AI Tutor",
			"PDF Reader",
			"Tables",
			"Flashcards Home",
			"Editor",
		]) {
			await button(name).click();
			assert(
				await ui.locator("main").evaluate((el) => el.scrollWidth <= el.clientWidth),
				"Overflow at " + width + " on " + name,
			);
		}
	}
	assert.deepEqual(await page.evaluate(() => errors), []);
	for (const selector of [
		".tabs button",
		".palette button",
		".history button",
		".hue",
		".share",
		"header .done",
	]) {
		assert(
			await ui
				.locator(selector)
				.evaluateAll(
					(els) =>
						els.length > 0 &&
						els.every(
							(el) => el.clientHeight >= 42 && el.scrollWidth <= el.clientWidth + 1,
						),
				),
			selector,
		);
	}
	assert(
		await ui.locator("header").evaluate((el) => el.clientHeight < 70),
		"Mobile header should fit one row",
	);
	await ui.locator(".mock").getByText("Rock flour", { exact: true }).click();
	assert.equal(await button("Yellow").getAttribute("aria-pressed"), "true");
	await button("View preview ↑").click();
	await button("Yellow").click();
	await ui.getByText(/Text on yellow highlight/).waitFor();
	await button("Share / Import").click();
	await field("Paste theme code").fill(code);
	assert(await ui.locator("dialog").evaluate((el) => el.scrollWidth <= el.clientWidth));
	await button("Close").click();
	await page.setViewportSize({ width: 980, height: 700 });
	await start("?dark");
	await css("body.dark");
	await css("--bat-page:#171a29");
	await open();
	// Only RemNote's appearance controls the builder, even with a different preview.
	const background = (selector) =>
		ui.locator(selector).evaluate((el) => getComputedStyle(el).backgroundColor);
	await ui.locator("body.dark").waitFor();
	// RemNote's white token can resolve to black in a dark desktop widget.
	await ui
		.locator("body.dark")
		.evaluate((el) => el.style.setProperty("--rn-colors-white", "#000"));
	assert.equal(
		await ui.locator("header h1").evaluate((el) => getComputedStyle(el).color),
		"rgb(255, 255, 255)",
	);
	await ui.locator("body.dark").evaluate((el) => el.style.removeProperty("--rn-colors-white"));
	for (const selector of ["header", ".palette", ".inspector", ".share"]) {
		assert.equal(await background(selector), "rgb(35, 35, 41)");
	}
	await button("Share / Import").click();
	assert.equal(await background("dialog"), "rgb(35, 35, 41)");
	await button("Close").click();
	const setAppearance = async (darkMode) => {
		await page.evaluate(
			(darkMode) => send(frames.studio, { eventId: "setDarkMode", args: { darkMode } }),
			darkMode,
		);
		await ui.locator(darkMode ? "body.dark" : "body.light").waitFor();
	};
	await setAppearance(false);
	assert.equal(await background("header"), "rgb(255, 255, 255)");
	assert.equal(await background('[data-role="page"].fill'), "rgb(23, 26, 41)");
	await setAppearance(true);
	assert.equal(await background("header"), "rgb(35, 35, 41)");
	await button("Queue").click();
	await button("Study card").click();
	await capture("queue");
	await button("Search").click();
	await button("Panel").click();
	await capture("search");
	// Clicking a sample control should select its color without writing a theme.
	const storedTheme = await page.evaluate(() => JSON.stringify(storage));
	for (const [tab, sample, role] of [
		["Search", "Clear", "Secondary text"],
		["AI Tutor", "Quiz Me", "Accent"],
		["PDF Reader", "Rock flour", "Yellow"],
		["Tables", "Turquoise", "Inset"],
		["Flashcards Home", "Today’s Goal", "Text"],
	]) {
		await button(tab).click();
		await ui.locator(".mock").getByText(sample, { exact: true }).first().click();
		assert.equal(await button(role).getAttribute("aria-pressed"), "true", tab);
	}
	assert.equal(await page.evaluate(() => JSON.stringify(storage)), storedTheme);
	await button("Done").click();
	await page.evaluate(() => send(frames.index, { eventId: "onDeactivate", args: {} }));
	await page.waitForFunction(() => !document.querySelector("#theme").textContent);
	await start("?upgrade");
	await css("--bat-page:#112233");
	await css("--bat-accent:#ff9900");
	assert.match(
		await page.evaluate(() => storage["build-a-theme/upgrade"]),
		/^BAT1\.dark\.112233.*\.Evening$/,
	);
	await open();
	await field("Starting palette").selectOption("0");
	await css("--bat-page:#ffffff");
	await button("Done").click();
	// Changes to old settings after the upgrade must never override a saved theme.
	await page.evaluate(() => {
		change("base", "#123");
		change("name", "Stale name");
		command("reload-theme");
	});
	await open();
	await button("Share / Import").click();
	assert.equal(await field("Theme name").inputValue(), "Iris");
	assert.match(await field("Your theme code").inputValue(), /^BAT1\.light\.ffffff/);
	await button("Close").click();
	await field("Starting palette").selectOption("legacy");
	await css("--bat-page:#112233");
	assert.deepEqual(await page.evaluate(() => errors), []);
	const local = await browser.newPage();
	local.on("pageerror", (e) => errors.push(e.message));
	local.setDefaultTimeout(3000);
	const preview = "https://preview.test/";
	await local.route("**/*", (route) =>
		route.request().url() === preview
			? route.fulfill({ path: "ThemeStudio.html", contentType: "text/html" })
			: route.abort(),
	);
	await local.goto(preview);
	await local.getByLabel("Hex color").fill("#abcdef");
	await local.getByText("✓ Saved").waitFor();
	await local.reload();
	assert.equal(await local.getByLabel("Hex color").inputValue(), "#abcdef");
	assert.deepEqual(errors, []);
	console.log("Packaged SDK widgets passed Chromium integration and layout checks.");
} catch (error) {
	console.log(
		await page.evaluate(() => ({
			errors,
			calls: calls.slice(-12),
			registered: listeners.size,
		})),
	);
	await page.screenshot({ path: "/tmp/failed.png" });
	throw error;
} finally {
	await browser.close();
}
