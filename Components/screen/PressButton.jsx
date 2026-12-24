"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useStill } from "@/lib/motion/still";
import css from "./press.module.css";

const MotionLink = motion.create(Link);
// the face sits above its own edge: it lifts a touch on hover and lands on press
const face = { rest: { y: 0 }, hover: { y: -2 }, press: { y: 5 } };
const spring = { type: "spring", stiffness: 700, damping: 22, mass: 0.6 };

// the words roll up and a second line takes their place. swap is that line;
// without one the same words roll through. only the first is read out.
const roll = { type: "spring", stiffness: 420, damping: 32 };
const first = { rest: { y: "0%" }, hover: { y: "-160%" }, press: { y: "-160%" } };
const second = { rest: { y: "160%" }, hover: { y: "0%" }, press: { y: "0%" } };

// where the light falls on the face follows the pointer
function light(event) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--lx", `${((event.clientX - box.left) / box.width) * 100}%`);
}

export default function PressButton({ href, tone = "green", size = "", wide = false, swap = "", children, className = "", ...rest }) {
  const still = useStill();
  const props = {
    "data-press": "",
    className: `${css.press} ${css[tone]} ${size ? css[size] : ""} ${wide ? css.wide : ""} ${className}`,
    initial: "rest", animate: "rest", whileHover: still ? undefined : "hover", whileFocus: still ? undefined : "hover", whileTap: still ? undefined : "press",
    onPointerMove: light, ...rest,
  };
  const inside = <motion.span className={css.face} variants={face} transition={spring}>
    {size === "round" ? children : <span className={css.words}><motion.span variants={first} transition={roll}>{children}</motion.span><motion.span variants={second} transition={roll} aria-hidden="true">{swap || children}</motion.span></span>}
  </motion.span>;
  if (!href) return <motion.button type="button" {...props}>{inside}</motion.button>;
  return /^https?:/.test(href) ? <motion.a href={href} {...props}>{inside}</motion.a> : <MotionLink href={href} {...props}>{inside}</MotionLink>;
}
