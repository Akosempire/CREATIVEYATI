"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useStill } from "@/lib/motion/still";

// words light up one after another as the paragraph is scrolled through. the
// resting grey is #767676, still readable on black before its turn comes.
function Word({ children, progress, from, to }) {
  const color = useTransform(progress, [from, to], ["#767676", "#ffffff"]);
  return <motion.span style={{ color }}>{children} </motion.span>;
}

export default function RevealText({ children, className = "" }) {
  const box = useRef(null);
  const still = useStill();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.88", "end 0.5"] });
  const words = String(children).split(" ");
  return <p ref={box} className={className}>{still ? children : words.map((word, index) => <Word key={index} progress={scrollYProgress} from={index / words.length} to={Math.min(1, (index + 3) / words.length)}>{word}</Word>)}</p>;
}
