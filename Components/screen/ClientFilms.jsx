"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStill } from "@/lib/motion/still";
import { FilmButton, LoopFilm } from "./Film";
import css from "@/app/academy/academy.module.css";

const slide = { type: "spring", visualDuration: 0.5, bounce: 0.12 };
const ease = [0.76, 0, 0.24, 1];

// every client is named from the start; the open one shows what they said, and
// their film plays beside it. one film on screen at a time, in its own shape.
export default function ClientFilms({ title, slides }) {
  const still = useStill();
  const [active, setActive] = useState(0);
  const film = slides[active].film;
  return <div className={css.clients}>
    <h2>{title}</h2>
    <ul className={css.clientList}>
      {slides.map((item, index) => {
        const open = index === active;
        return <li key={item.name} data-open={open || undefined}>
          <h3><button type="button" aria-expanded={open} aria-controls={`client-${index}`} onClick={() => setActive(index)}>{item.name}<span>{item.role}</span></button></h3>
          <motion.div id={`client-${index}`} className={css.clientWords} inert={!open} initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} transition={still ? { duration: 0 } : slide}>
            <blockquote>“{item.quote}”</blockquote>
            {item.film && <div><FilmButton film={item.film} tone="dark" size="small" swap="Play the film">Watch with sound</FilmButton>{item.credit && <small>{item.credit}</small>}</div>}
          </motion.div>
        </li>;
      })}
    </ul>
    <div className={css.clientStage}>
      <AnimatePresence initial={false}>
        {film && <motion.div key={active} className={css.clientFilm} data-portrait={film.ratio < 1 || undefined} style={{ aspectRatio: film.ratio }}
          initial={still ? false : { clipPath: "inset(100% 0% 0% 0% round 20px)", scale: 1.06 }} animate={{ clipPath: "inset(0% 0% 0% 0% round 20px)", scale: 1, opacity: 1 }} exit={still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96, transition: { duration: 0.35 } }} transition={{ duration: 0.75, ease }}>
          <LoopFilm film={film} fit="own" />
        </motion.div>}
      </AnimatePresence>
    </div>
  </div>;
}
