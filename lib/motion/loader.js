// shared by the layout (server) and the loader (browser)
export const LOADER_DONE = "site-loader:done";

// runs before first paint: admin never shows the loader
export const LOADER_GATE_SCRIPT = `if(/^\\/admin(\\/|$)/.test(location.pathname))document.documentElement.setAttribute("data-no-loader","")`;

// run once the page is actually visible, right away if it already is
export function whenRevealed(run) {
  if (document.documentElement.getAttribute("data-loader") === "done" || document.documentElement.hasAttribute("data-no-loader")) { run(); return () => {}; }
  window.addEventListener(LOADER_DONE, run, { once: true });
  const fallback = window.setTimeout(run, 6500);
  return () => { window.removeEventListener(LOADER_DONE, run); window.clearTimeout(fallback); };
}
