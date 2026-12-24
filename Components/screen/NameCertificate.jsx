"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import { useStill } from "@/lib/motion/still";
import css from "@/app/academy/certificate.module.css";

export const STUDENT_NAME_KEY = "avc_student_name";

// ---- engraved line work, the kind printed on banknotes and diplomas ----
const wave = (length, at, vertical, phase) => {
  let d = "";
  for (let i = 0; i <= length; i += 4) {
    const swing = at + 9 * Math.sin((i / length) * Math.PI * 2 * Math.round(length / 38) + phase);
    d += `${i ? "L" : "M"}${(vertical ? swing : i + 34).toFixed(1)} ${(vertical ? i + 34 : swing).toFixed(1)}`;
  }
  return d;
};
const rosette = (cx, cy, size, petals) => {
  let d = "";
  for (let i = 0; i <= 720; i += 3) {
    const a = (i * Math.PI) / 180, reach = size * (0.62 + 0.38 * Math.cos(petals * a));
    d += `${i ? "L" : "M"}${(cx + reach * Math.cos(a)).toFixed(1)} ${(cy + reach * Math.sin(a)).toFixed(1)}`;
  }
  return d;
};
const EDGE = [0, 1.05, 2.1, 3.15, 4.2, 5.25].flatMap((phase) => [wave(932, 34, false, phase), wave(932, 666, false, phase), wave(632, 34, true, phase), wave(632, 966, true, phase)]).join("");
const CORNERS = [[34, 34], [966, 34], [34, 666], [966, 666]].map(([x, y]) => rosette(x, y, 32, 5.5)).join("");
const MARK = [5.5, 7.5, 9.5].map((petals) => rosette(500, 350, 250, petals)).join("");

// a sample certificate you write on: the name line is the input. always marked
// as a sample, and the name stays in this browser so checkout can start with it.
export default function NameCertificate({ academy, course, signer }) {
  const id = useId();
  const still = useStill();
  const [name, setName] = useState("");
  const [writing, setWriting] = useState(false);
  const x = useMotionValue(0.5), y = useMotionValue(0.5);
  const soft = { stiffness: 140, damping: 18 };
  const rotateY = useSpring(useTransform(x, [0, 1], [-7, 7]), soft), rotateX = useSpring(useTransform(y, [0, 1], [5, -5]), soft);
  const shine = useMotionTemplate`${useTransform(x, (v) => v * 100)}% ${useTransform(y, (v) => v * 100)}%`;
  const turn = useTransform(x, [0, 1], ["0deg", "140deg"]);
  function move(event) {
    if (still || event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left) / box.width); y.set((event.clientY - box.top) / box.height);
  }
  function change(value) {
    setName(value);
    try { sessionStorage.setItem(STUDENT_NAME_KEY, value.trim()); } catch { /* private window */ }
  }
  const idle = !writing && !name;
  return <div className={css.stage} onPointerMove={move} onPointerLeave={() => { x.set(0.5); y.set(0.5); }}>
    <motion.div className={css.paper} role="group" aria-label={`Sample certificate for ${course}`} style={still ? undefined : { rotateX, rotateY, "--shine": shine, "--turn": turn }}>
      <svg className={css.engraving} viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true"><path d={MARK} opacity=".09" /><path d={EDGE} opacity=".55" /><path d={CORNERS} opacity=".8" /></svg>
      <p className={css.academy}>{academy}</p>
      <p className={css.title}>Certificate of completion</p>
      <p>Proudly presented to</p>
      <div className={css.nameLine} data-idle={idle || undefined} data-writing={writing || undefined}>
        <label className={css.srOnly} htmlFor={id}>Your name, as it would appear on the certificate</label>
        <input id={id} value={name} onChange={(event) => change(event.target.value)} onFocus={() => setWriting(true)} onBlur={() => setWriting(false)} maxLength={40} autoComplete="name" placeholder="Your name" spellCheck={false} data-long={name.length > 20 || undefined} />
        {idle && <span className={css.caret} aria-hidden="true" />}
        <motion.i aria-hidden="true" initial={false} animate={{ scaleX: writing ? 1 : 0 }} transition={{ type: "spring", stiffness: 200, damping: 26 }} />
        <AnimatePresence>{idle && <motion.span className={css.hint} aria-hidden="true" initial={{ opacity: 0, y: 6 }} animate={still ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -5, 0] }} exit={{ opacity: 0, scale: 0.9 }} transition={{ y: { duration: 1.6, repeat: 3, ease: "easeInOut" }, opacity: { duration: 0.2 } }}>Type here</motion.span>}</AnimatePresence>
      </div>
      <p>for completing <b>{course}</b></p>
      <div className={css.foot}>
        <p><b>{signer}</b>Instructor</p>
        <span className={css.seal} aria-hidden="true"><i /></span>
        <p><b>Sample</b>Yours comes with a link to verify it</p>
      </div>
      <span className={css.shine} aria-hidden="true" />
    </motion.div>
  </div>;
}
