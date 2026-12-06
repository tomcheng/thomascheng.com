// Builds the layout library from captures: for each layout, the full editor
// at the top of the page and the whole preview page, stitched. compose.cjs
// makes demo frames from these.
//
//   node scripts/editor-demo/library.cjs <capture-dir> <manifest>
//
// Each manifest line is `<name> <screenY> <screenY> ...`: the __goto offsets
// of <name>-0.png (the full editor, 1024×768), <name>-1.png, <name>-2.png…
// (the preview only, 743×768). Writes library/<name>.webp and
// library/<name>-page.webp.
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const OUT = path.join(__dirname, "library");
const PREVIEW_X = 281;
const W = 743;
const H = 768;

(async () => {
  const [dir, manifest] = process.argv.slice(2);
  if (!manifest) {
    console.error("usage: library.cjs <capture-dir> <manifest>");
    process.exit(1);
  }
  fs.mkdirSync(OUT, { recursive: true });
  const lines = fs.readFileSync(manifest, "utf8").trim().split("\n");
  for (const line of lines) {
    const [name, ...ys] = line.trim().split(/\s+/);
    const full = path.join(dir, `${name}-0.png`);
    await sharp(full)
      .extract({ left: 0, top: 0, width: 1024, height: H })
      .webp({ quality: 85 })
      .toFile(path.join(OUT, `${name}.webp`));

    // Stitch the preview: later captures only fill rows not yet covered.
    const height = Number(ys[ys.length - 1]) + H;
    const layers = [];
    let covered = 0;
    for (let i = 0; i < ys.length; i++) {
      const y = Number(ys[i]);
      const skip = Math.max(0, covered - y);
      if (skip >= H) continue;
      const file = path.join(dir, `${name}-${i}.png`);
      const left = i === 0 ? PREVIEW_X : 0;
      layers.push({
        input: await sharp(file)
          .extract({ left, top: skip, width: W, height: H - skip })
          .png()
          .toBuffer(),
        left: 0,
        top: y + skip
      });
      covered = y + H;
    }
    await sharp({
      create: { width: W, height, channels: 3, background: "#000" }
    })
      .composite(layers)
      .webp({ quality: 85 })
      .toFile(path.join(OUT, `${name}-page.webp`));
    console.log(`${name}: page ${W}x${height}`);
  }
})();
