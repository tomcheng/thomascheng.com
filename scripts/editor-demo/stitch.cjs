// Stitches preview-only captures (743×769, from the pinned editor's preview
// region) taken at known scroll offsets into one full-length image.
//
//   node scripts/editor-demo/stitch.cjs <out.png> <capture.png>:<screenY> [<capture.png>:<screenY> ...]
//
// screenY is what __goto() logged for that capture. Captures can overlap;
// later ones only fill rows the earlier ones didn't. STICKY_LEFT=200 (env)
// blanks that many pixels on the left of every capture but the first, for a
// pinned column like Blog's nav that would otherwise repeat.
const sharp = require("sharp");

const W = 743;
const H = 768;
const sticky = Number(process.env.STICKY_LEFT) || 0;

(async () => {
  const [out, ...specs] = process.argv.slice(2);
  if (!specs.length) {
    console.error("usage: stitch.cjs <out> <capture>:<screenY> ...");
    process.exit(1);
  }
  const captures = specs
    .map(s => {
      const i = s.lastIndexOf(":");
      return { file: s.slice(0, i), y: Number(s.slice(i + 1)) };
    })
    .sort((a, b) => a.y - b.y);
  const height = captures[captures.length - 1].y + H;
  const layers = [];
  let covered = 0;
  for (const { file, y } of captures) {
    const skip = Math.max(0, covered - y);
    if (skip >= H) continue;
    let buf = await sharp(file)
      .extract({ left: 0, top: skip, width: W, height: H - skip })
      .png()
      .toBuffer();
    if (sticky && y > 0) {
      const blank = await sharp({
        create: {
          width: sticky,
          height: H - skip,
          channels: 3,
          background: "#fff"
        }
      })
        .png()
        .toBuffer();
      buf = await sharp(buf)
        .composite([{ input: blank, left: 0, top: 0 }])
        .png()
        .toBuffer();
    }
    layers.push({ input: buf, left: 0, top: y + skip });
    covered = y + H;
  }
  await sharp({ create: { width: W, height, channels: 3, background: "#fff" } })
    .composite(layers)
    .png()
    .toFile(out);
  console.log(`${out} ${W}x${height}`);
})();
