import { build, context } from "esbuild";
import { zipSync } from "fflate";
import { readFile, writeFile, cp, copyFile, rm, readdir } from "node:fs/promises";

const dev = process.argv.includes("--dev");
const outdir = dev ? "dist-dev" : "dist";
await rm(outdir, { recursive: true, force: true });
await cp("public", outdir, { recursive: true });
await copyFile("README.md", outdir + "/README.md");
await copyFile("LICENSE", outdir + "/LICENSE");
await cp("docs", outdir + "/docs", { recursive: true });
// renderWidget requests App.css in every iframe. Studio styles are scoped and bundled.
await writeFile(outdir + "/App.css", "/* Styles ship with each widget. */");
const builds = await Promise.all(
	["", "-sandbox"].map((suffix) =>
		context({
			entryPoints: ["src/widgets/index.ts", "src/widgets/studio.tsx"],
			entryNames: "[name]" + suffix,
			outdir,
			bundle: true,
			format: "esm",
			target: "es2020",
			loader: { ".css": "text" },
			minify: !dev,
			define: { "process.env.NODE_ENV": JSON.stringify(dev ? "development" : "production") },
			banner: suffix ? {} : { js: "const IMPORT_META=import.meta;" },
		}),
	),
);
const preview = {
	entryPoints: ["tests/demo.tsx"],
	bundle: true,
	loader: { ".css": "text" },
	format: "esm",
};
if (dev) {
	const demo = await context({ ...preview, outdir });
	await copyFile("tests/demo.html", outdir + "/demo.html");
	await Promise.all([...builds, demo].map((b) => b.watch()));
	const { port } = await demo.serve({
		host: "127.0.0.1",
		port: Number(process.env.PORT || 4173),
		servedir: outdir,
		cors: { origin: ["*"] },
	});
	console.log("Plugin server http://127.0.0.1:" + port + " • Preview /demo.html");
} else {
	await Promise.all(
		builds.map(async (b) => {
			await b.rebuild();
			await b.dispose();
		}),
	);
	const files = {};
	for (const dir of ["", "docs/"]) {
		for (const file of await readdir(outdir + "/" + dir, { withFileTypes: true })) {
			if (file.isFile())
				files[dir + file.name] = await readFile(outdir + "/" + dir + file.name);
		}
	}
	await writeFile("PluginZip.zip", zipSync(files));
	const { outputFiles } = await build({ ...preview, minify: true, write: false });
	const html = await readFile("tests/demo.html", "utf8");
	await writeFile(
		"ThemeStudio.html",
		html.replace(' src="demo.js">', () => ">" + outputFiles[0].text),
	);
	console.log("Built PluginZip.zip and standalone ThemeStudio.html");
}
