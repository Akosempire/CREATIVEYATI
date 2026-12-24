"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CHECK } from "@/lib/content/academy-screen";
import { Modal } from "./Film";
import css from "@/app/academy/academy.module.css";

// two questions, one honest answer: which module to begin with.
export default function CourseCheck({ modules, cta }) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState([]);
  const close = useCallback(() => { setOpen(false); setAnswers([]); }, []);
  const heading = useRef(null);
  // the button just pressed is gone, so move focus to the new question or result
  useEffect(() => { if (answers.length) heading.current?.focus(); }, [answers.length]);
  const step = answers.length, question = CHECK[step];
  const wanted = answers[1] ? modules.find((module) => new RegExp(answers[1].match, "i").test(module.title)) || modules[0] : null;
  const first = answers[0] === CHECK[0].options[0] ? modules[0] : wanted;
  return <>
    <button type="button" className={`${css.pill} ${css.brand}`} onClick={() => setOpen(true)}>Take the quiz <i aria-hidden="true">→</i></button>
    {open && <Modal label="Where to start" onClose={close}>
      {question ? <>
        <p className={css.label}>[ {step + 1} of {CHECK.length} ]</p>
        <h2 ref={heading} tabIndex={-1}>{question.question}</h2>
        <div className={css.options}>{question.options.map((option) => { const text = option.label || option; return <button type="button" key={text} onClick={() => setAnswers([...answers, option])}>{text}<span aria-hidden="true">→</span></button>; })}</div>
      </> : <div>
        <p className={css.label}>[ Start here ]</p>
        <h2 ref={heading} tabIndex={-1}>Module {modules.indexOf(first) + 1}: {first.title}</h2>
        <p>{first === wanted ? `It has ${first.lessons} ${first.lessons === 1 ? "lesson" : "lessons"} on exactly that. The other modules are yours too, whenever you want them.` : `Begin with the basics, then move on to module ${modules.indexOf(wanted) + 1}, ${wanted.title}. Both are included.`}</p>
        <Link className={`${css.pill} ${css.brand}`} href={cta.href}>{cta.label} <i aria-hidden="true">→</i></Link>
      </div>}
    </Modal>}
  </>;
}
