"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStill } from "@/lib/motion/still";
import { FilmButton, LoopFilm } from "./Film";
import PressButton from "./PressButton";
import css from "@/app/academy/academy.module.css";

const spring = { type: "spring", stiffness: 170, damping: 24 };

// what a client said, next to the actual film, playing in its own shape
export default function ClientFilms({ slides, label }) {
  const still = useStill();
  const [[index, way], setPlace] = useState([0, 1]);
  const go = (step) => setPlace([(index + step + slides.length) % slides.length, step]);
  const slide = slides[index];
  const portrait = (slide.film?.ratio || 1) < 1;
  return <div className={css.clients} role="group" aria-roledescription="carousel" aria-label={label}>
    <AnimatePresence mode="wait" custom={way} initial={false}>
      <motion.div key={index} className={css.client} data-portrait={portrait || undefined}
        initial={still ? false : { opacity: 0, x: 70 * way }} animate={{ opacity: 1, x: 0 }} exit={still ? undefined : { opacity: 0, x: -50 * way, transition: { duration: 0.18 } }} transition={spring}>
        {slide.film && <div className={css.clientFilm} style={{ aspectRatio: slide.film.ratio }}><LoopFilm film={slide.film} fit="own" /></div>}
        <figure>
          <blockquote>{slide.quote}</blockquote>
          <figcaption>{slide.name}<span>{slide.role}{slide.credit && `. ${slide.credit}`}</span></figcaption>
        </figure>
      </motion.div>
    </AnimatePresence>
    <p className={css.srOnly} aria-live="polite">{`${index + 1} of ${slides.length}: ${slide.name}`}</p>
    <div className={css.clientNav}>
      <PressButton tone="dark" size="round" onClick={() => go(-1)} aria-label="Previous client">←</PressButton>
      <PressButton tone="dark" size="round" onClick={() => go(1)} aria-label="Next client">→</PressButton>
      <FilmButton film={slide.film} tone="dark" swap="Play the film">Watch with sound</FilmButton>
    </div>
  </div>;
}
