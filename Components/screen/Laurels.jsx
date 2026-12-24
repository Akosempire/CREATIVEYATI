"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { whenRevealed } from "@/lib/motion/loader";
import { useStill } from "@/lib/motion/still";
import css from "@/app/academy/academy.module.css";

// one half of a laurel, drawn from a short list of leaves; the other half is flipped
const LEAVES = [[17, 6, -20], [10, 13, -62], [17, 17, 18], [6, 25, -48], [14, 28, 34], [5, 38, -30], [13, 40, 52], [8, 51, -8], [16, 51, 68], [15, 61, 20]];
const REEL = [...Array(20).keys()].map((n) => n % 10);

// leaves open from the bottom of the branch up
function Half({ flip = false, open }) {
  return <svg className={flip ? css.flip : undefined} viewBox="0 0 26 68" aria-hidden="true">
    <path d="M19 3C9 16 5 36 20 65" fill="none" stroke="currentColor" />
    {LEAVES.map(([x, y, turn], index) => <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <motion.path d="M0-5.6C3-2.6 3 2.6 0 5.6C-3 2.6-3-2.6 0-5.6Z" fill="currentColor" initial={false} animate={{ scale: open ? 1 : 0 }} transition={open ? { type: "spring", stiffness: 260, damping: 13, delay: 0.25 + (LEAVES.length - index) * 0.055 } : { duration: 0 }} />
    </g>)}
  </svg>;
}

// every digit is a reel that spins past a full turn and settles on its number
function Counter({ value, run, delay }) {
  return <strong><span className={css.srOnly}>{value}</span><span className={css.reels} aria-hidden="true">{[...value].map((character, index) => /\d/.test(character)
    ? <span className={css.reel} key={index}><motion.span initial={false} animate={{ y: run ? `${-(Number(character) + 10) * 5}%` : "0%" }} transition={run ? { type: "spring", stiffness: 60, damping: 15, mass: 1.1, delay: delay + index * 0.12 } : { duration: 0 }}>{REEL.map((digit, place) => <i key={place}>{digit}</i>)}</motion.span></span>
    : <span key={index}>{character}</span>)}</span></strong>;
}

function Laurel({ figure, label, order }) {
  const still = useStill();
  // starts on the final number, so the html is right even without scripts
  const [run, setRun] = useState(true);
  useEffect(() => {
    if (still) return undefined;
    let frame = window.requestAnimationFrame(() => setRun(false));
    const cancel = whenRevealed(() => { frame = window.setTimeout(() => setRun(true), 450); });
    return () => { window.cancelAnimationFrame(frame); window.clearTimeout(frame); cancel(); };
  }, [still]);
  // hovering spins it again
  function again() {
    if (still || !run) return;
    setRun(false);
    window.setTimeout(() => setRun(true), 60);
  }
  return <motion.li onHoverStart={again} whileHover={still ? undefined : { y: -4 }} transition={{ type: "spring", stiffness: 320, damping: 18 }}>
    <Half open={run} /><p><Counter value={figure} run={run} delay={order * 0.14} /> {label}</p><Half flip open={run} />
  </motion.li>;
}

export default function Laurels({ items }) {
  return <ul className={css.laurels} data-m="hero-after">{items.map(([figure, label], index) => <Laurel key={label} figure={figure} label={label} order={index} />)}</ul>;
}
