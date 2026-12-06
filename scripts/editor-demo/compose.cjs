// Makes a demo frame from the layout library: the editor sidebar of a layout,
// with its preview scrolled to any offset.
//
//   node scripts/editor-demo/compose.cjs <layout> <screenY> <frame-name>
//   e.g. node scripts/editor-demo/compose.cjs large-twocol 213 27-large-twocol-scrolled
//
// <layout> is a library name (see library/), <screenY> the preview's scroll in
// on-screen pixels (page pixels × 0.560241; clamped to the bottom of the
// page). Writes src/images/substack/editor-demo/<frame-name>.webp.
const path = require("path");
const sharp = require("sharp");

const LIB = path.join(__dirname, "library");
const OUT = path.join(__dirname, "../../src/images/substack/editor-demo");
const PREVIEW_X = 281;
const W = 743;
const H = 768;

(async () => {
  const [layout, y, name] = process.argv.slice(2);
  if (!name) {
    console.error("usage: compose.cjs <layout> <screenY> <frame-name>");
    process.exit(1);
  }
  const page = path.join(LIB, `${layout}-page.webp`);
  const { height } = await sharp(page).metadata();
  const top = Math.max(0, Math.min(Number(y), height - H));
  const preview = await sharp(page)
    .extract({ left: 0, top, width: W, height: H })
    .png()
    .toBuffer();
  const out = path.join(OUT, `${name}.webp`);
  await sharp(path.join(LIB, `${layout}.webp`))
    .composite([{ input: preview, left: PREVIEW_X, top: 0 }])
    .webp({ quality: 85 })
    .toFile(out);
  console.log(`${out} (scroll ${top})`);
})();
