// shared by the layout (server) and the loader (browser)
export const LOADER_DONE = "site-loader:done";
export const LOADER_COUNTED = "site-loader:counted";

// runs before first paint: admin never shows the loader
export const LOADER_GATE_SCRIPT = `if(/^\\/admin(\\/|$)/.test(location.pathname))document.documentElement.setAttribute("data-no-loader","")`;

const stage = () => document.documentElement.hasAttribute("data-no-loader") ? "done" : document.documentElement.getAttribute("data-loader");
function once(name, ready, run) {
  if (ready) { run(); return () => {}; }
  let fallback = 0;
  const go = () => { stop(); run(); };
  const stop = () => { window.removeEventListener(name, go); window.clearTimeout(fallback); };
  window.addEventListener(name, go);
  fallback = window.setTimeout(go, 9000);
  return stop;
}

// run once the page is actually visible, right away if it already is
export const whenRevealed = (run) => once(LOADER_DONE, stage() === "done", run);
// run when the count reaches 100: still covered, but the page has finished loading
export const whenCounted = (run) => once(LOADER_COUNTED, stage() === "done" || stage() === "opening", run);

// ---- opening ----
// a page can put its own scene between the count and the reveal. it gets a
// `reveal` to call when the page underneath should start, and answers false if
// it can't play, which leaves the plain wipe.
let opening = null;
export function registerOpening(play) { opening = play; return () => { if (opening === play) opening = null; }; }
export const currentOpening = () => opening;
