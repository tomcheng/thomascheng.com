# Substack editor demo: capturing frames

The Website Editor walkthrough on the work page
(`src/components/common/EditorDemo.tsx`) is not a video. It's a set of
1024×768 screenshots of the real Substack website editor
(`src/images/substack/editor-demo/*.webp`), drawn on a canvas with a fake
cursor, carousel slides and scrolls in between. Changing the script means
editing `STEPS` and, usually, capturing new screenshots. This folder has what
that takes.

| File          | What it's for                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------- |
| `inject.js`   | Run in the editor tab first: simplifies the editor and preview for the demo, keeps it applied |
| `helpers.js`  | Run after it: pins the editor to 1024×768, tab/theme/block/scroll helpers                     |
| `frames.cjs`  | Crops captures and writes them as demo frames (WebP)                                          |
| `library/`    | Every Cinema hero × posts layout, in the finished colours and fonts (not bundled)             |
| `library.cjs` | Builds `library/` from captures                                                               |
| `compose.cjs` | Makes a demo frame from `library/` at any preview scroll                                      |
| `measure.cjs` | Measures a changed block between two frames, for the carousel slide numbers                   |
| `stitch.cjs`  | Joins scrolled preview captures into one full-length image                                    |

## How the demo works

- **`FRAME`** names each screenshot by index. Every file in
  `src/images/substack/editor-demo/` is loaded, sorted by name, so the folder
  must hold only the frames in use, and the two-digit prefixes must run in
  the same order as `FRAME`.
- **`TARGET`** is where each control is on the 1024×768 stage (the cursor's
  click points). Find them with `__R(element)` on the pinned editor.
- **`STEPS`** is the script: for each step, where the cursor clicks, which
  frame comes next, how it comes in (`transition`), and how long to hold. Cursor paths, timing and overshoot are
  generated from these in `buildTimeline`.
- **Transitions**:
  - `snap`: an instant switch. Used for themes, tabs, colours, fonts, as the
    editor does.
  - `blocks`: carousel slide. Only the changed block slides; what's below it
    in the same column moves up or down to its new place. Needs each block's
    `top` and bottom in both frames (see `measure.cjs`). `heroChange` and
    `postsChange` build these for the preview and the sidebar thumbnail.
  - `scrollToBlocks`: scroll the preview (`PREVIEW`) and slide at once, as
    when clicking a block's arrow scrolls it into view as it changes. Needs a
    `via` frame: the old layout, already scrolled. Distance is in on-screen
    pixels; negative scrolls up.
- **Start and end**: paused, the demo shows `LAST_FRAME`, which is also the
  "after" image of the before/after (`Work.tsx` imports it). Play jumps to
  `FIRST_FRAME` (Classic) and runs the steps.
- **The script** (2026-12): Classic → Letter → Blog → Gallery → Cinema; Colors:
  Midnight, Amber, Moody (which applies its first palette, Midnight again), Night;
  Fonts: Chic, Gloock & Spectral; back to Layout (the Theme tab, relabelled):
  every hero (Large name, Photo behind header, back to Photo below header),
  every posts layout (the preview scrolls down 430px; Feature, Two column,
  Three column, Feature list, Feature, Two column), then the hero
  arrow to Large name as the preview scrolls back up, and a beat on the
  finished design.

## The test publication

Captures use the test publication **thomastesting.substack.com**, set up as
"Salt & Ember" (food and fire): 16 posts rewritten with Unsplash covers, no
emails sent. The saved state is the demo's starting point: Classic theme,
"Substack" palette, SF Pro & Spectral fonts. Leave it saved like that. Make
the demo's changes without saving, and **Discard** at the end. Discard is also
the reliable way back to the white palette, since some palettes vanish from
Suggested after picking a dark one.

## Capturing

Use Chrome with the Claude in Chrome extension (Claude can drive it), or
DevTools and a screenshot tool that saves 1:1 pixels.

1. **Before you start**
   - Turn off password managers (LastPass) for the tab: they fill the account
     email into the preview's subscribe box. `inject.js` hides the default
     subscribe module too, but check every capture for your email address.
   - Open the website editor: `https://thomastesting.substack.com/publish/website-editor/home`.
2. **Simplify and pin.** Paste `inject.js`, then `helpers.js`, into the
   console, then run `await __pin()`. It should report `scale: 0.560241`. The
   editor now sits at the top left at 1024×768 whatever the window size, so
   the browser window doesn't need resizing.
3. **Capture** each state as the region (0, 0)–(1024, 768) of the page.
   - With the extension: `zoom` on that region (in screenshot coordinates,
     which are scaled when the window is wide; at 1300px wide and
     devicePixelRatio 1 they're page pixels) at `scale: 1` with
     `save_to_disk`. Anything less than `scale: 1` saves a smaller file.
     `screenshot` alone is downscaled.
   - Make the window bigger than 1024×768 and move the real mouse outside the
     editor first (`hover` at the far corner), or it shows in the capture.
4. **Convert**: `node scripts/editor-demo/frames.cjs <capture> <name> ...`.
5. **Measure** new carousel steps: `node scripts/editor-demo/measure.cjs
<from.webp> <to.webp>`, then put `top`, `oldBottom` and `newBottom` into
   the step's blocks.
6. **Clean up**: Discard in the editor, then `__unpin()` or reload.

### Helpers (from `helpers.js` and `inject.js`)

| Helper                 | Does                                                                     |
| ---------------------- | ------------------------------------------------------------------------ |
| `__tab(i)`             | Switches tab: 1 Theme, 2 Colors, 3 Fonts, 4 Assets                       |
| `__toTheme("Cinema")`  | Selects a theme                                                          |
| `__nextBlock("Hero")`  | Clicks a block's next-layout arrow; returns each block's current layout  |
| `__clickText("Moody")` | Clicks a button by its exact text (palette groups, pairing groups)       |
| `__SE_imagesOff()`     | Turns "Show images" off for the current theme (done for Letter and Blog) |
| `__scrollPreview(380)` | Scrolls the preview to a page offset; returns the on-screen offset       |
| `__goto(i, label)`     | For full-length captures: the i-th screenful, logged for `stitch.cjs`    |
| `__R(el)`              | An element's centre and size, for `TARGET`                               |

Pick a palette by its aria-label: `document.querySelector('button[aria-label="Night"]').click()`.
Pick a font pairing by its text, e.g. the button whose text is "Gloock" and "Spectral".

### Things that tripped us up

- **Scroll distances are on-screen pixels.** The preview renders 1328px wide
  scaled to 0.560241, so scrolling the page 380px moves it 213px on the
  stage. `__scrollPreview` returns both.
- **Hashed class names** (`.themeRow-J47KCC`, `.card-PXJlkE`…) change when
  Substack deploys. If `inject.js` stops working, find the new names in
  DevTools.
- **The theme arrows** step through `__SE_ORDER` (Classic, Letter, Blog,
  Gallery, Cinema…) because `inject.js` intercepts them; the real order differs.
- **"Show images"** is per theme and stays until Save or Discard. Its switch is
  hidden (it's in the Blocks heading row), so use `__SE_imagesOff()`.
- **Block layouts are remembered per theme** within a session: coming back to
  Cinema keeps the last hero you picked. Check what `__nextBlock` returns.
- **Tabs listen for pointer down**, not click: use `__tab` / `__press`.
- **Classic's hero** is narrowed to the body's three columns by `inject.js`,
  which needs to know the theme; it remembers the last one while you're on
  another tab.
- **Gloock second in Chic**: `inject.js` moves that one pairing up so it's in
  view without scrolling the sidebar.
- **Renaming a tab** (e.g. Theme to Layout): set `TAB_LABELS` in `inject.js`.
  Every frame shows the tab bar, so all of them need recapturing.

## The layout library

`library/` has all 12 Cinema layouts (hero: `below` Photo below header,
`large` Large name, `behind` Photo behind header; posts: `featurelist`,
`feature`, `twocol`, `threecol`) in Night and Gloock & Spectral, on the
Layout tab: `<hero>-<posts>.webp` is the whole editor at the top of the page,
`<hero>-<posts>-page.webp` the whole preview page. So the layout part of the
script can be changed without the editor:

```sh
node scripts/editor-demo/compose.cjs below-twocol 430 18-below-twocol-down
```

writes a frame with that layout's sidebar and its preview scrolled 430px.
Then measure the slides between frames with `measure.cjs` (the hero and posts
bottoms are in `HERO_BOTTOM` and `postsChange`).

To rebuild the library, for each layout capture the whole editor at the top
(`<name>-0.png`), then the preview only at `__goto(1)`, `__goto(2)`
(`<name>-1.png`, `<name>-2.png`), and list the `screenY`s in a manifest line
(`below-featurelist 0 768 1162`), then
`node scripts/editor-demo/library.cjs <capture-dir> <manifest>`. The hero
arrow cycles Photo below → Large name → Photo behind; the posts arrow Feature
→ Two column → Three column → Feature list.

## Full-length previews

To keep reference images of whole pages of other themes, capture the preview
region only ((281, 0, 1024, 768) at devicePixelRatio 1; 743×768) at `__goto(0, label)`, `__goto(1, label)`…
until it reaches the bottom, then:

```sh
node scripts/editor-demo/stitch.cjs out.png cap-0.png:0 cap-1.png:768 cap-2.png:906
```

using the `screenY` values from `__caplog`. Use `STICKY_LEFT=200` for Blog.
