"use client";

import { useEffect, useRef, useState } from "react";
import PressButton from "./PressButton";
import css from "./price-bar.module.css";

// the price, riding along at the bottom of the screen while the page scrolls.
// it steps aside wherever the page already shows a price: any [data-priced],
// and the footer.
export default function PriceBar({ title, price, sale, note, cta }) {
  const [shown, setShown] = useState(false);
  const bar = useRef(null);

  useEffect(() => {
    const priced = new Set();
    let ready = false;
    const watch = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.isIntersecting ? priced.add(entry.target) : priced.delete(entry.target);
      ready = true;
      place();
    });
    // nothing to follow until the first buttons have gone by
    const place = () => setShown(ready && priced.size === 0 && window.scrollY > window.innerHeight * 0.5);
    document.querySelectorAll("[data-priced], footer").forEach((item) => watch.observe(item));
    window.addEventListener("scroll", place, { passive: true });
    return () => { watch.disconnect(); window.removeEventListener("scroll", place); };
  }, []);

  // keyboard focus never lands underneath it
  useEffect(() => {
    const root = document.documentElement;
    root.style.scrollPaddingBottom = shown ? `${bar.current.offsetHeight + 40}px` : "";
    return () => { root.style.scrollPaddingBottom = ""; };
  }, [shown]);

  return <aside className={css.bar} ref={bar} data-shown={shown || undefined} inert={!shown} aria-label="Course price">
    <p className={css.title}><b>{title}</b><span>{note}</span></p>
    <p className={css.price}><strong>{price}</strong>{sale && <><s><span className={css.srOnly}>Was </span>{sale.was}</s><span className={css.save}>{sale.save}</span></>}</p>
    <PressButton href={cta.href} size="small" swap={cta.swap}>{cta.label}</PressButton>
  </aside>;
}
