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
      cancel = whenRevealed(() => {
        gsap.to(lines, { yPercent: 0, duration: 1.1, stagger: 0.1, ease: "power4.out" });
        gsap.to(rest, { autoAlpha: 1, duration: 0.8, delay: 0.55 });
        ScrollTrigger.refresh();
      });

      // ---- stats: characters come up from behind a mask ----
      find("stat").forEach((stat) => gsap.from(stat.querySelectorAll("i"), { yPercent: 115, duration: 0.9, stagger: 0.04, ease: "power4.out", scrollTrigger: { trigger: stat, start: "top 88%" } }));

      // ---- featured film grows until it meets its corner marks ----
      find("grow").forEach((film) => gsap.fromTo(film, { scale: 0.86 }, { scale: 1, ease: "none", scrollTrigger: { trigger: film, start: "top 95%", end: "center 55%", scrub: true } }));

      // ---- ticker is driven by the scroll, so it rests when the reader does ----
      find("ticker").forEach((line) => gsap.fromTo(line, { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger: { trigger: line, start: "top bottom", end: "bottom top", scrub: true } }));
    }, root);

    return () => { cancel(); context.revert(); lock.disconnect(); gsap.ticker.remove(tick); lenis.destroy(); };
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
