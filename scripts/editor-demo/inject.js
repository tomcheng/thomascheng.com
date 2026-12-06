// Run in the Substack website editor tab (DevTools console, or the browser
// extension's javascript tool). It keeps the demo's simplifications applied to
// the editor and to the preview iframe as they re-render, and makes the theme
// carousel step through the themes in demo order.
//
// Class names like `.themeRow-J47KCC` are CSS-module hashes from Substack's
// build at the time (2026-12). If something stops applying after a Substack
// deploy, find the new hash in DevTools and update it here.
(() => {
  const EDITOR_CSS = `
/* No Overview tab; spread the remaining four */
.tabList-_MWTnI > button.tab-OLpqGC:first-child { display: none !important; }
.tabList-_MWTnI { justify-content: space-between !important; }

/* Theme switcher: one full-width row, no "Your theme" label, no card, no description */
.themeRow-J47KCC .heading-hnBL3q { display: none !important; }
.themeRow-J47KCC .card-AEqqWM { border: 0 !important; background: none !important; box-shadow: none !important; }
.themeRow-J47KCC .block-B2nR_U > :not(.stepper-LKmiw2) { display: none !important; }
.themeRow-J47KCC { margin: -16px -16px 8px !important; padding: 12px 16px !important; background: #fff !important; border-bottom: 1px solid rgba(0,0,0,.1) !important; height: auto !important; }
.themeRow-J47KCC > * { padding-bottom: 0 !important; }
.themeRow-J47KCC .group-jtHM3r, .themeRow-J47KCC .card-AEqqWM, .themeRow-J47KCC .block-B2nR_U { padding: 0 !important; margin: 0 !important; height: auto !important; min-height: 0 !important; }
.themeRow-J47KCC .name-vk1Ofp { font-size: 17px !important; }

/* Blocks: no "Blocks" heading row (it also holds the "Show images" switch); white bordered card */
*:has(+ .card-PXJlkE) { display: none !important; }
.card-PXJlkE { background: #fff !important; border: 1px solid rgba(0,0,0,.1) !important; border-radius: 8px !important; }
.blockList-y_SD7S { background: transparent !important; }

/* No sample-posts toggle / device switcher under the preview */
.previewControls-xMJu7L { display: none !important; }

/* No "Unsaved changes" label next to "Now editing:" */
.pageNavUnsaved-qmg8gW { display: none !important; }
`;

  const PREVIEW_CSS = `
/* No default subscribe module in the sidebar. It also matters for privacy:
   the logged-in preview prefills the account's email address. */
.dt-content-block-sidebar-aside { display: none !important; }
.dt-content-block-sidebar-layout { display: block !important; }

/* Classic: the hero and the divider under it span the body's three columns
   (948px), not the full page. data-se-theme is set below. */
html[data-se-theme="Classic"] [class*="container-k4OAt1"] [class*="container-m3tNBN"] { max-width: 948px !important; margin: 0 auto !important; padding: 0 8px !important; box-sizing: border-box !important; }
html[data-se-theme="Classic"] :not([class*="two-column-list"]) > [class*="border-bottom-detail-themed"] { width: 100% !important; max-width: 932px !important; margin-left: auto !important; margin-right: auto !important; }

/* Blog: no Recommendations widget (and its dividers) in the left nav column */
.dt-header-actions > :has(> .dt-content-block-sidebar) { display: none !important; }

/* No scrollbar in captures */
html { scrollbar-width: none !important; }
`;

  // Fonts > Quick pairings > Chic: show "Gloock / Spectral" second, so the
  // cursor reaches it without scrolling the sidebar. Done per tile in JS: a
  // CSS rule on the tile list also reordered the Suggested list.
  const GLOOCK_SECOND = () => {
    for (const list of document.querySelectorAll(".tileList-BxiN4S")) {
      const tiles = [...list.children];
      const gloock = tiles.find(t => /^Gloock\b/.test(t.innerText.trim()));
      if (!gloock) continue;
      tiles.forEach((t, i) => (t.style.order = i === 0 ? "0" : "2"));
      gloock.style.order = "1";
    }
  };

  // The tab labels to show, by their real text.
  const TAB_LABELS = { Theme: "Layout" };
  const RELABEL_TABS = () => {
    for (const tab of document.querySelectorAll(".tabList-_MWTnI > button")) {
      const walker = document.createTreeWalker(tab, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const label = TAB_LABELS[n.nodeValue.trim()];
        if (label) n.nodeValue = label;
      }
    }
  };

  const put = (doc, id, css) => {
    if (!doc || !doc.head) return;
    let s = doc.getElementById(id);
    if (!s) {
      s = doc.createElement("style");
      s.id = id;
      doc.head.appendChild(s);
    }
    if (s.textContent !== css) s.textContent = css;
  };

  // Theme carousel in demo order: the dots are reordered, and the arrows step
  // through this order by clicking the matching dot.
  window.__SE_ORDER = [
    "Classic",
    "Letter",
    "Blog",
    "Gallery",
    "Cinema",
    "Studio",
    "Market"
  ];
  const ORDER_CSS = window.__SE_ORDER
    .map(
      (n, i) =>
        `.themeRow-J47KCC .dots-P6ezxf > button[aria-label="${n}"] { order: ${i}; }`
    )
    .join("\n");

  clearInterval(window.__SE_timer);
  window.__SE_timer = setInterval(() => {
    put(document, "se-editor", EDITOR_CSS + ORDER_CSS);
    GLOOCK_SECOND();
    RELABEL_TABS();
    // The theme row exists only on the Theme tab, so remember the last one.
    const theme =
      document
        .querySelector(
          '.themeRow-J47KCC .dots-P6ezxf > button[aria-current="true"]'
        )
        ?.getAttribute("aria-label") ||
      window.__SE_lastTheme ||
      "";
    window.__SE_lastTheme = theme;
    document.querySelectorAll("iframe").forEach(f => {
      try {
        put(f.contentDocument, "se-preview", PREVIEW_CSS);
        const html = f.contentDocument.documentElement;
        if (html.dataset.seTheme !== theme) html.dataset.seTheme = theme;
      } catch {
        // cross-origin frame
      }
    });
    // The Overview tab is hidden, so move off it to Theme. The tab list
    // reacts to pointer/mouse down, not click.
    const tabs = document.querySelectorAll(
      ".tabList-_MWTnI > button.tab-OLpqGC"
    );
    if (tabs[0]?.getAttribute("aria-selected") === "true" && tabs[1])
      window.__press(tabs[1]);
  }, 200);

  if (!window.__SE_arrowHook) {
    window.__SE_arrowHook = true;
    document.addEventListener(
      "click",
      e => {
        const a = e.target.closest?.(
          '.themeRow-J47KCC button[aria-label="Next theme"], .themeRow-J47KCC button[aria-label="Previous theme"]'
        );
        if (!a) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        const row = a.closest(".themeRow-J47KCC");
        const current = row
          .querySelector('.dots-P6ezxf > button[aria-current="true"]')
          ?.getAttribute("aria-label");
        const order = window.__SE_ORDER;
        let i = order.indexOf(current);
        i =
          a.getAttribute("aria-label") === "Next theme"
            ? (i + 1) % order.length
            : (i - 1 + order.length) % order.length;
        row
          .querySelector(`.dots-P6ezxf > button[aria-label="${order[i]}"]`)
          .click();
      },
      true
    );
  }

  // Presses a control that listens for pointer/mouse down rather than click
  // (the editor's tabs).
  window.__press = el => {
    for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"]) {
      const E = type.startsWith("pointer") ? PointerEvent : MouseEvent;
      el.dispatchEvent(
        new E(type, { bubbles: true, button: 0, pointerType: "mouse" })
      );
    }
  };

  // "Show images" is per theme and remembered across theme switches until
  // Save or Discard. Its switch is in the hidden Blocks heading row; call
  // this after selecting Letter or Blog.
  window.__SE_imagesOff = () => {
    const sw = document.querySelector(".switchRow-N9XUUi button[role=switch]");
    if (sw?.getAttribute("aria-checked") === "true") sw.click();
  };
})();
