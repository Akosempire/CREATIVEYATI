"use client";

import { useState } from "react";
import css from "@/app/academy/academy.module.css";

// full-screen quotes over a still. moves only when someone asks it to.
export default function QuoteSlider({ slides, label }) {
  const [index, setIndex] = useState(0);
  const go = (step) => setIndex((now) => (now + step + slides.length) % slides.length);
  return <section className={css.quotes} aria-roledescription="carousel" aria-label={label}>
    {slides.map((slide, i) => <div key={slide.quote} className={css.quote} data-on={i === index || undefined} inert={i !== index}>
      <img src={slide.image} alt="" style={{ objectPosition: slide.focal }} loading="lazy" decoding="async" />
      <figure><figcaption>{slide.name}<span>{slide.role}</span></figcaption><blockquote>{slide.quote}</blockquote></figure>
    </div>)}
    <p className={css.srOnly} aria-live="polite">{`${index + 1} of ${slides.length}: ${slides[index].quote} ${slides[index].name}`}</p>
    <div className={css.quoteNav}>
      <button type="button" onClick={() => go(-1)} aria-label="Previous quote">←</button>
      <button type="button" onClick={() => go(1)} aria-label="Next quote">→</button>
    </div>
  </section>;
}
