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

The manifest keeps `omnitheme`. After initial sync, the index widget reads the original setting IDs. When saved values exist, missing or invalid colors use the old defaults, including the previous release’s light target with a dark palette. New installs use Iris or Midnight according to the SDK widget’s appearance at setup. If an installation only used implicit defaults, the SDK may provide no values to distinguish it from a new install.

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

Unused colors and the placeholder import field are left alone. A one-time copy of the migrated colors goes to `build-a-theme/upgrade` before the active palette is written to `build-a-theme/v1`. Restore reuses this copy. It does not reinstall old styling rules. The popup saves a validated code together with the current settings as a baseline. The public SDK has no settings setter. Keeping a baseline lets a fresh visual edit take precedence over stale settings text and lets the next setting edit take effect immediately.

## Design boundaries

- `src/theme.ts` defines the 20 roles, starter palettes, RGB parsing and contrast calculation. A BAT1 code has four parts separated by dots. They are the version, appearance, 120 hex digits in role order and a URI-encoded name. Names can contain dots. Keep the fixture test stable and introduce a new version and decoder for incompatible changes.
- `src/theme.css` is the only stylesheet registered with RemNote. The renderer inserts validated six-digit colors and chooses the light or dark selector. Prefer RemNote’s semantic variables. Scope any component overrides to the selected appearance. Keep popup layout in `src/studio.css`.
- `src/widgets/index.ts` owns CSS registration and the commands. `src/widgets/studio.tsx` connects the editor to public plugin storage. The plugin requests no knowledge-base scopes. Do not add note reads to populate previews.
- The SDK requires React 17. Keep React, React DOM and their types aligned until the peer dependency changes. SDK 0.0.46 also depends on Zod 3. npm audit reports [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) through this dependency. The suggested forced fix downgrades the SDK to 0.0.7. Check for a compatible SDK update before release. The theme decoder uses a bounded string parser and never passes share codes to Zod.

## Real-app smoke test before publishing

1. Load the plugin in a disposable RemNote test workspace. Run **Build a Theme** from the command menu. Check popup sizing on desktop and mobile.
2. Change page, text and accent. Check a document, references, the sidebar, search, highlights and selected text. Switch RemNote appearance and confirm the other mode is unaffected.
3. Open Beautiful Queue. Check card edges, progress and answer visibility. Check both light and dark themes and a custom queue background.
4. Change a color in Plugin Settings, reopen the popup, export a code, switch palettes and import the first code. Turn the theme off and back on. Restart RemNote and check persistence.
5. Repeat with a 0.4 installation with saved colors. Confirm **Restore previous version** remains available after changing colors and restarting. Check sync on another device before shipping.
