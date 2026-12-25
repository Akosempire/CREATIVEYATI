"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { whenRevealed } from "@/lib/motion/loader";

// all scroll movement on the academy page, found through data-m attributes so
// the page itself stays a server component. nothing runs under reduced motion.
export default function ScreenMotion() {
  useEffect(() => {
    const root = document.querySelector("main[data-screen='full']");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    gsap.registerPlugin(ScrollTrigger);

    // ---- smooth scroll ----
    const lenis = new Lenis({ anchors: true, stopInertiaOnNavigate: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const lock = new MutationObserver(() => { if (document.documentElement.classList.contains("tb-locked")) lenis.stop(); else lenis.start(); });
    lock.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const find = (name) => root.querySelectorAll(`[data-m="${name}"]`);
    let cancel = () => {};
    const context = gsap.context(() => {
      // ---- hero lines rise once the loader lifts ----
      const lines = root.querySelectorAll('[data-m="hero"] > span > span'), rest = find("hero-after");
      gsap.set(lines, { yPercent: 110 }); gsap.set(rest, { autoAlpha: 0 });
      const timed = root.querySelectorAll('[data-read="timed"]');
      gsap.set(timed, { "--p": 0 });
      cancel = whenRevealed(() => {
        gsap.to(lines, { yPercent: 0, duration: 1.1, stagger: 0.1, ease: "power4.out" });
        gsap.to(rest, { autoAlpha: 1, duration: 0.8, delay: 0.55 });
        gsap.to(timed, { "--p": 1, duration: 1.8, delay: 0.7, ease: "none" });
        ScrollTrigger.refresh();
      });

      // ---- featured film grows until it meets its corner marks ----
      find("grow").forEach((film) => gsap.fromTo(film, { scale: 0.86 }, { scale: 1, ease: "none", scrollTrigger: { trigger: film, start: "top 95%", end: "center 55%", scrub: true } }));

      // ---- ticker is driven by the scroll, so it rests when the reader does ----
      find("ticker").forEach((line) => gsap.fromTo(line, { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger: { trigger: line, start: "top bottom", end: "bottom top", scrub: true } }));
    }, root);

    return () => { cancel(); context.revert(); lock.disconnect(); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  // ---- text lights up as it is read ----
  // measured fresh on every scroll, so opening a section or a late image can't
  // leave it out of step. a line starts near the bottom edge and is fully lit
  // by the time it is a third of the way up.
  useEffect(() => {
    const root = document.querySelector("main[data-screen='full']");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const known = new WeakMap();
    let first = true, frame = 0;
    const measure = () => {
      frame = 0;
      const height = window.innerHeight, reach = height * 0.3;
      const left = document.documentElement.scrollHeight - height - window.scrollY;
      const todo = [];
      root.querySelectorAll('[data-read=""]').forEach((text) => {
        const box = text.getBoundingClientRect();
        if (!box.height) return;
        // text that turns up later (a book picked, a question opened) is lit from the start
        if (!known.has(text)) known.set(text, first || box.top > height ? -1 : "lit");
        const last = known.get(text);
        if (last === "lit") return;
        let part = (height * 0.92 - box.top) / (reach + box.height);
        // the end of the page can't scroll any higher, so it finishes there
        if (box.top < height && left < reach) part = Math.max(part, 1 - left / reach);
        part = Math.round(Math.min(1, Math.max(0, part)) * 1000) / 1000;
        if (part !== last) todo.push([text, part]);
      });
      todo.forEach(([text, part]) => { known.set(text, part); text.style.setProperty("--p", part); });
      first = false;
    };
    const ask = () => { if (!frame) frame = window.requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", ask, { passive: true });
    const size = new ResizeObserver(ask);
    size.observe(root);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); size.disconnect(); };
  }, []);

  // ---- the grey band's label follows whichever list is passing through it ----
  // information, not decoration, so it works with motion switched off too
  useEffect(() => {
    const glide = document.querySelector('[data-m="glide"]');
    const second = glide?.querySelector('[data-m="glide-second"]');
    if (!second) return undefined;
    const swap = () => { glide.dataset.group = second.getBoundingClientRect().top < window.innerHeight / 2 + 20 ? "2" : "1"; };
    swap();
    window.addEventListener("scroll", swap, { passive: true });
    return () => window.removeEventListener("scroll", swap);
  }, []);
  return null;
}
