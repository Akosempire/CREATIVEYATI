"use client";

import { useEffect, useState } from "react";
import { stagger, useAnimate } from "motion/react";
import { registerOpening } from "@/lib/motion/loader";

// ---- the stack opening ----
// after the count: every film drops into one stack down the middle of the
// screen, then the middle one opens into its real place on the page (target)
// and pushes the rest away. films[0] is the one that opens. a click, a key or
// a scroll skips to the end.
const SLOTS = 7, MIDDLE = 3;
const fall = { type: "spring", visualDuration: 0.62, bounce: 0.22 };
const open = { type: "spring", visualDuration: 0.95, bounce: 0 };

// the middle slot is the film that opens; the others fill the slots around it
function deal(films) {
  const [lead, ...rest] = films;
  const others = rest.length ? rest : [lead];
  let next = 0;
  return Array.from({ length: SLOTS }, (_, slot) => (slot === MIDDLE ? lead : others[next++ % others.length]));
}

// a youtube still is 4:3 with bars, so it is enlarged until only film shows
// (a tall film sits in the middle of it, and is sized by the stylesheet)
const isTall = (film) => !film.photo && film.ratio < 1;
const zoom = (film) => (film.photo || isTall(film) ? 1 : 1.36);
const Still = ({ film, only }) => <img src={film.src} alt="" decoding="async" className={only} data-tall={isTall(film) || undefined} style={{ "--ratio": film.ratio, objectPosition: film.focal, transform: zoom(film) === 1 ? undefined : `scale(${zoom(film)})` }} />;

const played = new Set();
const loaded = (img) => img.complete && img.naturalWidth > 0;

export default function StackOpening({ films, target, name }) {
  const [scope, animate] = useAnimate();
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let alive = true;
    const off = registerOpening((reveal) => {
      const root = scope.current;
      if (!root || played.has(name)) return false;
      // someone who came for a section, or scrolled already, goes straight there
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || (location.hash && location.hash !== "#work") || window.scrollY > 10) return false;
      const cards = [...root.querySelectorAll("[data-card]")], lead = cards[MIDDLE];
      if (!lead) return false;
      played.add(name);
      play(root, cards, lead, reveal);
      return true;
    });

    async function play(root, cards, lead, reveal) {
      let skipped = false, waiting = () => {}, place = null;
      const running = [];
      const run = (...args) => { const a = animate(...args); running.push(a); if (skipped) a.complete(); return a; };
      const skip = () => { skipped = true; running.forEach((a) => a.complete()); waiting(); };
      // springs take a while to settle fully; the next move starts before that
      const wait = (ms) => new Promise((done) => { if (skipped) { done(); return; } waiting = done; window.setTimeout(done, ms); });
      const events = ["pointerdown", "keydown", "wheel", "touchmove"];
      events.forEach((type) => window.addEventListener(type, skip, { passive: true }));
      const end = () => { if (place) place.style.visibility = ""; events.forEach((type) => window.removeEventListener(type, skip)); if (alive) setGone(true); };

      try {
        // moving between pages, the stills may still be on their way
        // the film that opens can be a different one on a phone; css shows the right one
        const leadImage = [...lead.querySelectorAll("img")].find((img) => getComputedStyle(img).display !== "none");
        await Promise.race([Promise.all([...root.querySelectorAll("img")].filter((img) => getComputedStyle(img).display !== "none").map((img) => img.decode().catch(() => {}))), new Promise((done) => { window.setTimeout(done, 900); })]);
        if (!alive || !loaded(leadImage)) { reveal(); end(); return; }

        // ---- they fall, the bottom one first ----
        const drop = -(root.clientHeight + 200);
        const upward = [...cards].reverse();
        upward.forEach((card) => { card.style.transform = `translateY(${drop}px)`; });
        root.dataset.on = "";
        run(upward, { y: [drop, 0] }, { ...fall, delay: stagger(0.085) });
        await wait(1180);
        if (!alive) return;

        // ---- the middle one opens ----
        const height = root.clientHeight, width = root.clientWidth;
        const from = lead.getBoundingClientRect();
        const goal = document.querySelector(target), spot = goal?.getBoundingClientRect();
        const seen = spot && spot.width > 0 && Math.min(spot.bottom, height) - Math.max(spot.top, 0) > spot.height * 0.6;
        // below the fold (phones): open over the whole screen, then lift away
        const to = seen ? spot : { left: 0, top: 0, width, height };
        const radius = seen ? getComputedStyle(goal).borderRadius : "0px";
        Object.assign(lead.style, { position: "fixed", margin: 0, zIndex: 2, transform: "none", left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
        const step = from.height + 10;
        const away = (slot) => (slot < MIDDLE ? -1 : 1) * (Math.max(from.top - to.top, to.top + to.height - from.bottom, height / 2) + step);
        // a card on the page stays empty until the film lands in it
        const small = seen && to.width < width * 0.98;
        if (small) { place = goal; goal.style.visibility = "hidden"; }
        reveal();
        cards.forEach((card, slot) => { if (slot !== MIDDLE) run(card, { y: away(slot) }, open); });
        if (small) run(root.querySelector("[data-black]"), { opacity: [1, 0] }, { duration: 0.6, delay: 0.3, ease: "easeInOut" });
        run(lead, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px`, borderRadius: radius }, open);
        await wait(980);
        if (!alive) return;

        // ---- hand over to the film underneath ----
        if (place) { place.style.visibility = ""; place = null; }
        if (seen) { root.querySelector("[data-black]").style.opacity = 0; await run(lead, { opacity: 0 }, { duration: 0.45, ease: "easeOut" }); }
        else await run(root, { clipPath: ["inset(0 0 0% 0)", "inset(0 0 100% 0)"] }, { duration: 0.75, ease: [0.76, 0, 0.24, 1] });
      } finally { reveal(); end(); }
    }
    return () => { alive = false; off(); };
  }, [animate, name, scope, target]);

  if (gone || !films.length) return null;
  return <div className="stack-opening" ref={scope} aria-hidden="true">
    <span className="stack-black" data-black="" />
    <div className="stack-column">
      {deal(films).map((film, slot) => <span className="stack-slot" key={slot}><span className="stack-card" data-card="">
        {film.tall ? <><Still film={film} only="on-wide" /><Still film={film.tall} only="on-tall" /></> : <Still film={film} />}
      </span></span>)}
    </div>
  </div>;
}
