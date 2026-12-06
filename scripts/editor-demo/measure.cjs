// Measures the block that changed between two frames, for the `blocks` in
// EditorDemo.tsx (heroChange, postsChange): within a column, the rows above
// `top` match exactly, and the rows below the block match after a vertical
// shift. Prints top, the block's bottom in each frame, and the shift.
//
//   node scripts/editor-demo/measure.cjs <from.webp> <to.webp> [x0 x1]
//
// The columns default to the preview (281–1012) and the sidebar (0–280).
// TOL (env) is the mean per-channel difference a row may have and still match;
// WebP noise needs about 10.
const sharp = require("sharp");

const TOL = Number(process.env.TOL) || 10;

const load = async file => {
  const { data, info } = await sharp(file)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
};

const rowDiff = (A, ya, B, yb, x0, x1) => {
  let sum = 0;
  for (let x = x0; x < x1; x++)
    for (let c = 0; c < 3; c++)
      sum += Math.abs(
        A.data[(ya * A.w + x) * 3 + c] - B.data[(yb * B.w + x) * 3 + c]
      );
  return sum / ((x1 - x0) * 3);
};

const measure = (A, B, x0, x1) => {
  const H = A.h;
  let top = 0;
  while (top < H && rowDiff(A, top, B, top, x0, x1) < TOL) top++;
  // The shift with the most matching rows counted up from the bottom; a few
  // misses in a row are allowed for compression noise.
  let best = { shift: 0, matched: -1, oldBottom: H };
  for (let d = -400; d <= 400; d++) {
    let matched = 0;
    let misses = 0;
    let y = d >= 0 ? H - 1 - d : H - 1;
    let lastGood = y + 1;
    while (y > top && y + d > top) {
      if (rowDiff(A, y, B, y + d, x0, x1) < TOL) {
        matched++;
        misses = 0;
        lastGood = y;
      } else if (++misses > 4) break;
      y--;
    }
    if (matched > best.matched)
      best = { shift: d, matched, oldBottom: lastGood };
  }
  return {
    top,
    oldBottom: best.oldBottom,
    newBottom: best.oldBottom + best.shift,
    shift: best.shift,
    matched: best.matched
  };
};

(async () => {
  const [from, to, x0, x1] = process.argv.slice(2);
  if (!to) {
    console.error("usage: measure.cjs <from> <to> [x0 x1]");
    process.exit(1);
  }
  const A = await load(from);
  const B = await load(to);
  const columns = x1
    ? { column: [Number(x0), Number(x1)] }
    : { preview: [281, 1012], sidebar: [0, 280] };
  const rows = {};
  for (const [name, [a, b]] of Object.entries(columns))
    rows[name] = measure(A, B, a, b);
  console.table(rows);
})();
