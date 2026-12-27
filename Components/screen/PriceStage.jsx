"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { useStill } from "@/lib/motion/still";
import PressButton from "./PressButton";
import css from "@/app/academy/shelf.module.css";

// one offer on one slab. light follows the pointer, the digits roll into place
// and each line is ticked off when the slab comes into view.
export default function PriceStage({ title, price, sale, note, items, cta }) {
  const box = useRef(null);
  const still = useStill();
  const inView = useInView(box, { once: true, amount: 0.3 });
  const seen = inView || still;
  // `initial` stays the same for everyone: switching it to false right after load leaves the price hidden
  const [over, setOver] = useState(-1);
  function follow(event) {
    const area = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--px", `${event.clientX - area.left}px`);
    event.currentTarget.style.setProperty("--py", `${event.clientY - area.top}px`);
  }
  return <div className={css.slab} data-priced="" ref={box} onPointerMove={follow}>
    <div className={css.offer}>
      <h3>{title}</h3>
      {sale && <p className={css.sale}><s><span className={css.srOnly}>Was </span>{sale.was}</s><span>{sale.save}</span></p>}
      <p className={css.srOnly}>{price}{note && `, ${note}`}</p>
      <p className={css.figure} aria-hidden="true">{[...price].map((character, index) => <span key={index}><motion.i initial={{ y: "110%" }} animate={seen ? { y: 0 } : undefined} transition={still ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 22, delay: 0.05 * index }}>{character}</motion.i></span>)}</p>
      {note && <p className={css.note} aria-hidden="true">{note}</p>}
      <PressButton href={cta.href} swap={cta.swap} wide>{cta.label}</PressButton>
      <p className={css.after}>Your course opens as soon as you’ve paid.</p>
    </div>
    <ul onPointerLeave={() => setOver(-1)}>{items.map((item, index) => <li key={item} onPointerEnter={() => setOver(index)}>
      {over === index && !still && <motion.span layoutId="price-line" className={css.line} transition={{ type: "spring", stiffness: 480, damping: 38 }} />}
      <svg viewBox="0 0 24 24" aria-hidden="true"><motion.path d="M5 12.5l4.6 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={seen ? { pathLength: 1 } : undefined} transition={still ? { duration: 0 } : { duration: 0.45, delay: 0.25 + index * 0.09 }} /></svg>
      <span>{item}</span></li>)}</ul>
  </div>;
}
