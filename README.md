# Build a Theme

Pick colors directly on a sample RemNote page. Watch your notes, study cards and menus change as you go. You can start from a palette or use your own hex colors.

**On iOS and Android**, your theme applies to the web-based parts of RemNote. Some native screens and menus keep RemNote’s built-in light or dark colors, so they may look different from the previews.

![The Build a Theme editor with a clickable sample note, a color picker, and 20 swatches](docs/editor.png)

[What’s new in 1.0](docs/changelog.md)

## Make your first theme

1. Enable the plugin in RemNote. Run **Build a Theme** from the command menu, or go to **Settings → Plugin Settings → Build a Theme → Open visual configurator**.
2. Open **Palettes** and choose *Iris* or *Field notes* for a light theme, or *Midnight* or *Ember* for a dark one. **Apply in** chooses which RemNote appearance gets your theme. It leaves the other appearance alone.
3. Click the title to change **Text**, the empty space around it for **Page**, or a link for **Accent**. Drag in the color square and move the rainbow slider. You can also type a hex color or click the sample beside it for your device’s picker.
4. Try [Queue](docs/queue.png), [Search](docs/search.png), AI Tutor, PDF Reader, Tables and Flashcards Home. The examples use fictional content. Clicking a sample control selects its color without starting a review or spending AI credits. RemNote controls some colors separately, including the PDF page and its annotations.
5. Changes save automatically. Use **Undo** and **Redo** as you experiment. **Palettes → Revert session** goes back to the colors you had when you opened the editor. Wait for **Saved**, then choose **Done**.

You can reach every color from the swatches, including on narrow screens where the sidebar is hidden. With a keyboard, tab to a swatch, press Space, then use the arrow keys in the color square. Hold Shift for larger steps. For body text, aim for at least **4.5:1** contrast against the page.

## Share or import

Open **Share / Import**, name the theme and choose **Copy code**. If your browser blocks clipboard access, copy the selected text manually. The code includes the name, appearance and colors. It contains no notes or account information.

Paste a friend's complete `BAT1.` code in **Import a theme**. Check the name, appearance and swatches, then choose **Apply theme**. Undo works for imports too. Export your current code first if you want to keep both themes for later. RemNote stores one active palette.

## Plugin Settings

Use **Open visual configurator** to edit colors and appearance. Choosing **Done** returns you to your document. Name your theme in **Share / Import**. **Apply my theme** turns the saved theme on or off without changing the palette.

- **No change?** Check **Apply my theme** and make sure **Apply in** matches RemNote’s light or dark appearance. Try **Reload Theme** from the command menu after sync finishes. Another theme or custom CSS can also override colors.
- **Hard to read?** Switch off **Apply my theme** in Plugin Settings. You can still design or import a replacement, then turn the theme back on.
- **Save failed?** Copy your theme code before closing. Retry the save when storage is available.

## Upgrading from 0.4

Keep the existing plugin installed and let RemNote sync. The first upgrade detects saved settings, keeps the name and appearance, and maps the old colors to their new jobs. **Palettes → Restore previous version** restores a copy of the migrated palette, even after you try another theme. You can undo the restore. Old unused settings stay untouched.

If you never saved any settings, you may see a new starter palette. The old release’s placeholder ThemeCode field did not export a working code. See the [migration table and developer guide](docs/development.md) for the exact mapping and how to run this branch locally.

## Privacy

RemNote asks for read access to descendants of a Rem named **Build a Theme (omnitheme)**. The plugin uses fictional previews and never queries your notes. Theme codes contain only your palette, appearance and theme name.

## Credits

Created by [Nathan Solis](https://github.com/coldenate). Thanks to the RemNote plugin community, JamesB and [Catppuccin](https://github.com/catppuccin/remnote) for the original theme and palette. [MIT license](LICENSE).
