// Turns 1024×769 captures of the pinned editor into demo frames: crops to
// 1024×768 and writes WebP (quality 85) into src/images/substack/editor-demo.
//
//   node scripts/editor-demo/frames.cjs <capture.png> <frame-name> [<capture.png> <frame-name> ...]
//   e.g. node scripts/editor-demo/frames.cjs /path/screenshot-12.png 00-classic
//
// Frame names sort into the order of FRAME in EditorDemo.tsx, so keep the
// two-digit prefix in step with it.
const path = require("path");
const sharp = require("sharp");

const OUT = path.join(__dirname, "../../src/images/substack/editor-demo");
const args = process.argv.slice(2);
if (!args.length || args.length % 2) {
  console.error("usage: frames.cjs <capture> <name> [<capture> <name> ...]");
  process.exit(1);
}
(async () => {
  for (let i = 0; i < args.length; i += 2) {
    const [capture, name] = [args[i], args[i + 1]];
    const out = path.join(OUT, `${name}.webp`);
    await sharp(capture)
      .extract({ left: 0, top: 0, width: 1024, height: 768 })
      .webp({ quality: 85 })
      .toFile(out);
    console.log(out);
  }
})();
