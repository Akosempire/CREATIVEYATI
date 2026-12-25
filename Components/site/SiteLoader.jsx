"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LOADER_COUNTED, LOADER_DONE, currentOpening } from "@/lib/motion/loader";

// the black count-to-100 screen, on every public page. it covers a full page
// load, then the wait between pages. admin stays out of it, and so do lesson
// changes, unless one is genuinely slow.
const quiet = (path) => path.startsWith("/admin");

export default function SiteLoader() {
  const pathname = usePathname() || "/";
  const [state, setState] = useState("load");
  const [percent, setPercent] = useState(0);
  const job = useRef(null);
  const shownFor = useRef(pathname);

  // climbs quickly, then slows; only finish() can take it to 100
  const start = useCallback((least) => {
    window.clearInterval(job.current?.timer);
    const began = performance.now();
    const entry = { began, least, finished: false };
    entry.timer = window.setInterval(() => {
      const t = (performance.now() - began) / 1000;
      setPercent((now) => Math.max(now, Math.min(94, Math.round(94 * (1 - Math.exp(-t * 2.2))))));
    }, 60);
    job.current = entry;
  }, []);

  const finish = useCallback(() => {
    const entry = job.current;
    if (!entry || entry.finished) return;
    entry.finished = true;
    window.setTimeout(() => {
      if (job.current !== entry) return;
      window.clearInterval(entry.timer);
      setPercent(100);
      window.setTimeout(() => {
        if (job.current !== entry) return;
        job.current = null;
        document.documentElement.setAttribute("data-loader", "opening");
        window.dispatchEvent(new Event(LOADER_COUNTED));
        let told = false;
        const reveal = (how) => {
          if (told) return;
          told = true;
          setState(how);
          document.documentElement.setAttribute("data-loader", "done");
          window.dispatchEvent(new Event(LOADER_DONE));
        };
        // the page's own scene, when it has one and can play it; else the wipe
        if (currentOpening()?.(() => reveal("gone"))) { setState("handoff"); window.setTimeout(() => reveal("done"), 5000); }
        else reveal("done");
      }, 160);
    }, Math.max(0, entry.least - (performance.now() - entry.began)));
  }, []);

  // ---- full page load ----
  useEffect(() => {
    if (document.documentElement.hasAttribute("data-no-loader")) return undefined;
    let seen = false;
    try { seen = sessionStorage.getItem("avc_loader") === "1"; sessionStorage.setItem("avc_loader", "1"); } catch { /* private window */ }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    start(calm ? 0 : seen ? 350 : 1300);
    if (document.readyState === "complete") finish(); else window.addEventListener("load", finish, { once: true });
    const cap = window.setTimeout(finish, 3500);
    // coming back with the browser's back button can restore a covered page
    const shown = (event) => { if (event.persisted) { job.current = null; setState("done"); } };
    window.addEventListener("pageshow", shown);
    return () => { window.clearTimeout(cap); window.clearInterval(job.current?.timer); window.removeEventListener("load", finish); window.removeEventListener("pageshow", shown); };
  }, [start, finish]);

  // ---- between pages ----
  useEffect(() => {
    let wait = 0, bail = 0;
    const cover = () => {
      setPercent(0); setState("cover");
      document.documentElement.removeAttribute("data-loader");
      start(420);
      // a click that ends up going nowhere must not leave the screen black
      bail = window.setTimeout(finish, 6000);
    };
    const click = (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || url.pathname.startsWith("/api/") || /\.\w{2,5}$/.test(url.pathname)) return;
      if (quiet(url.pathname) || quiet(location.pathname)) return;
      const lesson = url.pathname.startsWith("/learn") && location.pathname.startsWith("/learn");
      window.clearTimeout(wait);
      if (lesson) wait = window.setTimeout(cover, 500); else cover();
    };
    document.addEventListener("click", click, true);
    const arrived = () => { window.clearTimeout(wait); window.clearTimeout(bail); };
    window.addEventListener("site-loader:arrived", arrived);
    return () => { arrived(); document.removeEventListener("click", click, true); window.removeEventListener("site-loader:arrived", arrived); };
  }, [start, finish]);

  useEffect(() => {
    if (shownFor.current === pathname) return;
    shownFor.current = pathname;
    window.dispatchEvent(new Event("site-loader:arrived"));
    finish();
  }, [pathname, finish]);

  return <div className="site-loader" data-state={state} aria-hidden="true">
    <span>[ AI Video Creator ]</span><span>[ <b>{String(percent).padStart(2, "0")}</b> percent ]</span>
  </div>;
}
