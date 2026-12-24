"use client";

import { useId, useState } from "react";
import css from "@/app/academy/academy.module.css";

export const STUDENT_NAME_KEY = "avc_student_name";

// a sample certificate with the visitor's name on it. always marked as a sample.
// the name stays in this browser, so checkout can start with it.
export default function NameCertificate({ academy, course, signer }) {
  const id = useId();
  const [name, setName] = useState("");
  function change(value) {
    setName(value);
    try { sessionStorage.setItem(STUDENT_NAME_KEY, value.trim()); } catch { /* private window */ }
  }
  return <div className={css.certWrap}>
    <div className={css.cert} role="img" aria-label={`Sample certificate of completion for ${course}`}>
      <p>{academy}</p>
      <p className={css.certTitle}>Certificate</p>
      <p>of completion, proudly presented to</p>
      <p className={css.certName} data-long={name.length > 22 || undefined}>{name.trim() || "Your name"}</p>
      <p>for completing {course}</p>
      <div className={css.certFoot}><p><b>{signer}</b>Instructor</p><i /><p><b>Sample</b>Yours comes with a link to verify it</p></div>
    </div>
    <label className={css.certField} htmlFor={id}><span>[ Your name ]</span>
      <input id={id} value={name} onChange={(event) => change(event.target.value)} maxLength={40} autoComplete="name" placeholder="Type it here" />
    </label>
  </div>;
}
