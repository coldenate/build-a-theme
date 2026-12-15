# Working on Build a Theme

## Run and verify

Use Node 24 and npm. The repository has a single lockfile.

```sh
npm ci
npm run dev
```

The server listens at `http://127.0.0.1:4173`. Open `/demo.html` for the editor with browser-local storage. Use the server root for RemNote’s development plugin loader. Set `PORT` to change the port. Source changes rebuild the widgets. Refresh the preview or reload the development plugin to pick them up. Restart the server for changes to static assets.

```sh
npm test
npm run check-types
npm run build
npm run test:browser
```

`npm run verify` runs the tests, build (including type and SDK checks), then browser suite. Set `CHROMIUM` to a Chromium executable if it is outside `/usr/bin/chromium`. Set `SCREENSHOTS=1` when running the browser suite to refresh the three sample images, then rebuild to include them in the archive. Run `npm run format` after editing source.

- **PluginZip.zip** is the plugin package. It contains the manifest, widgets, logo and docs. It excludes the demo, test harness and TypeScript sources.
- **ThemeStudio.html** runs the same visual editor on its own. It uses browser storage and works without a RemNote account. Copy a theme code to transfer colors into the plugin.
- **tests/host.html** is an offline test double. Playwright loads the packaged SDK widgets in iframes, delivers lifecycle events, handles settings and storage messages, and applies the registered CSS to fixture elements. No requests go to RemNote. This checks the SDK bridge and visible behavior. Real app layout, sync across devices, and future CSS changes still need a RemNote smoke test.

## Migration from 0.4.1

The manifest keeps `omnitheme`. After initial sync, the index widget checks for a saved 1.0 palette. Only when it is missing does the widget register and read the original setting IDs with empty defaults. RemNote can skip saved values for unregistered IDs. Keep these rows hidden in `src/launcher.css` and test with distinct saved values. When saved values exist, missing or invalid colors use the old defaults, including the previous release’s light target with a dark palette. New installs use Iris or Midnight according to the SDK widget’s appearance at setup. If an installation only used implicit defaults, the SDK may provide no values to distinguish it from a new install.

| Old setting | Current role |
| --- | --- |
| `name`, `type` | Theme name, appearance |
| `base` | Page and initial study card |
| `mantle`, `crust` | Sidebar, inset |
| `surface0`, `surface1`, `surface2` | Panel, border, hover |
| `text`, `subtext1`, `subtext0` | Text, secondary text, hint |
| `accent-color` | Accent |
| `overlay0`, `overlay2` | Disabled controls, scrollbar |
| `peach`, `mauve` | Orange, purple |
| `red`, `yellow`, `green`, `blue`, `pink` | Same named highlights |

Unused colors and the placeholder import field are left alone. A one-time copy of the migrated colors goes to `build-a-theme/upgrade` before the active palette is written to `build-a-theme/v1`. Restore reuses this copy. It does not reinstall old styling rules. After migration the configurator reads and saves the active theme code directly. Changes to legacy settings cannot override it.

## Design boundaries

- `src/theme.ts` defines the 20 roles, starter palettes, RGB parsing and contrast calculation. A BAT1 code has four parts separated by dots. They are the version, appearance, 120 hex digits in role order and a URI-encoded name. Names can contain dots. Keep the fixture test stable and introduce a new version and decoder for incompatible changes.
- `src/theme.css` supplies the live palette. RemNote also requests the static `public/theme.css` for theme manifests. That file contains only a comment. The separate launcher stylesheet keeps the configurator accessible when the palette is disabled. The renderer inserts validated six-digit colors and chooses the light or dark selector. Prefer RemNote’s semantic variables. Scope any component overrides to the selected appearance. Keep popup layout in `src/studio.css`.
- `src/widgets/index.ts` owns CSS registration and the commands. `src/widgets/studio.tsx` connects the editor to public plugin storage. Read access is limited to descendants of a Rem named Build a Theme (omnitheme) for SDK activation. Do not add note reads to populate previews.
- The SDK requires React 17. Keep React, React DOM and their types aligned until the peer dependency changes. SDK 0.0.46 also depends on Zod 3. npm audit reports [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) through this dependency. The suggested forced fix downgrades the SDK to 0.0.7. Check for a compatible SDK update before release. The theme decoder uses a bounded string parser and never passes share codes to Zod.

## Real-app smoke test before publishing

1. Load the plugin in a disposable RemNote test workspace. Run **Build a Theme** from the command menu. Check popup sizing on desktop and mobile.
2. Change page, text and accent. Check a document, references, the sidebar, search, highlights and selected text. Switch RemNote appearance and confirm the other mode is unaffected.
3. Open Beautiful Queue. Check card edges, progress and answer visibility. Check both light and dark themes and a custom queue background.
4. Open the configurator from Plugin Settings, change a color, reopen the popup, export a code, switch palettes and import the first code. Turn the theme off and back on. Restart RemNote and check persistence.
5. Repeat with a 0.4 installation with saved colors. Confirm **Restore previous version** remains available after changing colors and restarting. Test cross-device sync separately in a synced test knowledge base.

### Mobile theme coverage

In a disposable local knowledge base, enable dark mode, set DevTools device emulation to 390 × 844 and reload RemNote. Look for the five bottom navigation buttons. In Build a Theme, import this Signal code via Share / Import.

```text
BAT1.dark.280039003c43100038571151eba0ff135f68fffbb080ffe6ffb1ed00ffb3133c119582bcff6acfff7589ffaa45fff10070ff5665dfffc598ffff6dcf.Signal
```

Look for stock gray or blue controls against purple pages, teal sidebars and mint accents. Check selected states as well as resting controls. Preserve document ink, PDF paper and annotation colors.
