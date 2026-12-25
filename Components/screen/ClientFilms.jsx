"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useStill } from "@/lib/motion/still";
import Read from "./Read";
import { FilmButton, LoopFilm } from "./Film";
import css from "@/app/academy/academy.module.css";

const slide = { type: "spring", visualDuration: 0.5, bounce: 0.12 };
const deal = { type: "spring", visualDuration: 0.6, bounce: 0.2 };

// where a card sits: in front, peeking out right, peeking out left, or tucked behind
const FRONT = { x: "0%", scale: 1, rotate: 0 };
const RIGHT = { x: "46%", scale: 0.84, rotate: 5 };
const LEFT = { x: "-46%", scale: 0.84, rotate: -5 };
const BEHIND = { x: "0%", scale: 0.8, rotate: 0 };
const placeOf = (step, count) => (step === 0 ? FRONT : step === 1 ? RIGHT : step === count - 1 ? LEFT : BEHIND);

// client names open on the left; their films sit in a deck on the right. only the
// front one plays. the names are the real controls: clicking or swiping the deck
// does the same thing, so it stays hidden from screen readers.
export default function ClientFilms({ title, slides }) {
  const still = useStill();
  const [active, setActive] = useState(0);
  const count = slides.length;
  const move = (by) => setActive((now) => (now + by + count) % count);
  return <div className={css.clients}>
    <h2><Read>{title}</Read></h2>
    <ul className={css.clientList}>
      {slides.map((item, index) => {
        const open = index === active;
        return <li key={item.name} data-open={open || undefined}>
          <h3><button type="button" aria-expanded={open} aria-controls={`client-${index}`} onClick={() => setActive(index)}>{item.name}<i aria-hidden="true" /></button></h3>
          <motion.div id={`client-${index}`} className={css.clientWords} inert={!open} initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} transition={still ? { duration: 0 } : slide}>
            <blockquote><Read>“{item.quote}”</Read></blockquote>
            <div>{item.film && <FilmButton film={item.film} tone="dark" size="small" swap="Play the film">Watch with sound</FilmButton>}<small>{item.role}{item.credit && <><br />{item.credit}</>}</small></div>
          </motion.div>
        </li>;
      })}
    </ul>
    <div className={css.clientDeck} aria-hidden="true">
      {slides.map((item, index) => {
        const step = (index - active + count) % count, front = step === 0;
        return item.film && <motion.div key={item.name} className={css.clientCard} style={{ zIndex: front ? 3 : step === 1 || step === count - 1 ? 2 : 1 }}
          initial={false} animate={placeOf(step, count)} transition={still ? { duration: 0 } : deal}
          whileHover={front || still ? undefined : { scale: 0.88 }} onTap={() => { if (!front) setActive(index); }}
          drag={front && count > 1 ? "x" : false} dragSnapToOrigin dragElastic={0.5} dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 60) move(info.offset.x < 0 ? 1 : -1); }}>
          <LoopFilm film={item.film} fit={item.film.ratio < 1 ? "own" : "cover"} hold={!front} sharp />
          <motion.span className={css.clientShade} initial={false} animate={{ opacity: front ? 0 : 0.58 }} transition={{ duration: still ? 0 : 0.4 }} />
        </motion.div>;
      })}
    </div>
  </div>;
}
