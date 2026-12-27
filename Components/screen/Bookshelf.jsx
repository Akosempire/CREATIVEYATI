"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStill } from "@/lib/motion/still";
import Read from "./Read";
import PressButton from "./PressButton";
import css from "@/app/academy/shelf.module.css";

const spring = { type: "spring", stiffness: 260, damping: 20 };

// a bookcase: the course faces out in its real cover, its modules stand beside
// it. pick any book and it slides forward while the label below changes.
export default function Bookshelf({ course, modules, upcoming, price, sale, cta, more }) {
  const still = useStill();
  const books = [
    ...modules.map((module, index) => ({ key: module.id, name: module.title, short: module.short, kind: `Module ${index + 1}`, note: module.note, body: module.body })),
    ...upcoming.map((item) => ({ key: item.title, name: item.title, short: item.short || item.title, kind: "Coming soon", body: item.body, soon: true })),
  ];
  const [picked, setPicked] = useState("course");
  const book = books.find((item) => item.key === picked);
  const pull = still ? {} : { whileHover: { y: -10, z: 46, rotateY: -16 }, whileTap: { z: 20 } };

  return <div className={css.unit}>
    <div className={css.case} role="group" aria-label="Course bookshelf">
      <div className={css.row}>
        <motion.button type="button" className={css.cover} aria-pressed={picked === "course"} onClick={() => setPicked("course")} initial={false} animate={still ? {} : { rotateY: picked === "course" ? -13 : -4, z: picked === "course" ? 50 : 0 }} whileHover={still ? undefined : { rotateY: -20, z: 70 }} transition={spring}>
          <span className={css.pages} aria-hidden="true" /><span className={css.back} aria-hidden="true" />
          <span className={css.front}>{course.cover ? <img src={course.cover} alt={`${course.title}, the course cover`} style={{ objectPosition: course.focal }} /> : <strong>{course.title}</strong>}</span>
        </motion.button>
      </div>
      <div className={css.row}>
        {books.map((item, index) => <motion.button type="button" key={item.key} className={css.book} data-look={index % 4} data-soon={item.soon || undefined} aria-pressed={picked === item.key} aria-label={`${item.short}. ${item.kind}: ${item.name}`} onClick={() => setPicked(item.key)}
          initial={false} animate={still ? {} : { y: picked === item.key ? -14 : 0, z: picked === item.key ? 60 : 0, rotateY: picked === item.key ? -20 : 0 }} {...pull} transition={spring}>
          <span className={css.side} aria-hidden="true" /><span className={css.top} aria-hidden="true" />
          <span className={css.spine} aria-hidden="true"><i data-n={item.soon ? "" : index + 1} /><b>{item.short}</b><i /></span>
        </motion.button>)}
      </div>
    </div>
    <div className={css.label}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={picked} aria-live="polite" initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={still ? undefined : { opacity: 0, y: -8, transition: { duration: 0.12 } }} transition={{ duration: 0.3 }}>
          {book ? <><p>{book.kind}{book.note && `, ${book.note}`}</p><h3><Read>{book.name}</Read></h3><p><Read>{book.body}</Read></p></> : <><p>{course.note}</p><h3><Read>{course.title}</Read></h3><p><Read>{course.body}</Read></p></>}
        </motion.div>
      </AnimatePresence>
      <div className={css.buy} data-priced="">
        <p>{price}{sale && <s><span className={css.srOnly}>Was </span>{sale.was}</s>}</p>
        <div><PressButton href={cta.href} swap={cta.swap}>{cta.label}</PressButton><PressButton href={more} tone="dark" swap="See the course">Learn more</PressButton></div>
      </div>
    </div>
  </div>;
}
