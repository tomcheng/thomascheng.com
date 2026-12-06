// Capture helpers. Run in the editor tab after inject.js. Every helper waits
// for the editor and preview to settle before returning.

window.__sleep = ms => new Promise(r => setTimeout(r, ms));
const preview = () => document.querySelector("iframe");

// Pins the editor to the 1024×768 stage the demo is drawn on, at the top left
// of the window, without resizing the browser window. At that size the preview
// iframe renders 1328px wide scaled by 0.560241. Remove with __unpin() or a
// reload.
window.__pin = async () => {
  const style =
    document.getElementById("se-size") ||
    document.head.appendChild(
      Object.assign(document.createElement("style"), { id: "se-size" })
    );
  style.textContent =
    ".editorFrame-jJHKYO { width: 1024px !important; height: 768px !important; inset: 0 auto auto 0 !important; }";
  window.dispatchEvent(new Event("resize"));
  await __sleep(1500);
  const f = preview();
  return {
    scale: f.getBoundingClientRect().width / f.contentWindow.innerWidth
  };
};
window.__unpin = () => {
  document.getElementById("se-size")?.remove();
  window.dispatchEvent(new Event("resize"));
};

// Centre and size of an element, for click targets (stage coordinates once
// pinned, as the editor is at 0,0).
window.__R = el => {
  const r = el.getBoundingClientRect();
  return {
    x: Math.round(r.x + r.width / 2),
    y: Math.round(r.y + r.height / 2),
    w: Math.round(r.width),
    h: Math.round(r.height)
  };
};

// Editor tabs, by position: 1 Theme, 2 Colors, 3 Fonts, 4 Assets (0 is the
// hidden Overview).
window.__tab = async i => {
  __press(document.querySelectorAll(".tabList-_MWTnI > button.tab-OLpqGC")[i]);
  await __sleep(1200);
};

window.__theme = () =>
  document
    .querySelector(
      '.themeRow-J47KCC .dots-P6ezxf > button[aria-current="true"]'
    )
    ?.getAttribute("aria-label");

window.__toTheme = async name => {
  document
    .querySelector(
      `.themeRow-J47KCC .dots-P6ezxf > button[aria-label="${name}"]`
    )
    .click();
  await __sleep(2200);
  return __theme();
};

// Clicks a block's next-layout arrow ("Hero", "Posts", "Header", "Footer") and
// returns the selected layout of each block.
window.__nextBlock = async kind => {
  document
    .querySelector(`.card-PXJlkE button[aria-label="Next ${kind} layout"]`)
    .click();
  await __sleep(1800);
  return [
    ...document.querySelectorAll('.card-PXJlkE button[aria-current="true"]')
  ].map(e => e.getAttribute("aria-label"));
};

// Clicks the first button whose text is exactly `text` (palettes like
// "Moody", pairing tabs like "Chic").
window.__clickText = async text => {
  [...document.querySelectorAll("button")]
    .find(b => b.innerText.trim() === text)
    .click();
  await __sleep(1200);
};

// Scrolls the preview to `y` page pixels and returns the on-screen offset
// (page pixels × scale). The demo's scroll distances are on-screen pixels.
window.__scrollPreview = async y => {
  const f = preview();
  f.contentWindow.scrollTo(0, y);
  await __sleep(500);
  const scale = f.getBoundingClientRect().width / f.contentWindow.innerWidth;
  return {
    pageY: f.contentWindow.scrollY,
    screenY: Math.round(f.contentWindow.scrollY * scale)
  };
};

// For full-length preview captures: scrolls to the i-th screenful (clamped to
// the bottom) and logs where it landed for stitch.cjs.
window.__caplog = window.__caplog || [];
window.__goto = async (i, label) => {
  const f = preview();
  const w = f.contentWindow;
  const max = w.document.documentElement.scrollHeight - w.innerHeight;
  w.scrollTo(0, Math.min(i * 1371, max));
  await __sleep(450);
  const scale = f.getBoundingClientRect().width / w.innerWidth;
  const entry = {
    label,
    i,
    screenY: Math.round(w.scrollY * scale),
    max: Math.round(max * scale)
  };
  __caplog.push(entry);
  return entry;
};
