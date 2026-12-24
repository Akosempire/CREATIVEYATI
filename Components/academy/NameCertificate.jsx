"use client";

import { useId, useState } from "react";

export const STUDENT_NAME_KEY = "avc_student_name";

// a sample certificate with the visitor's name on it. always marked as a sample,
// and the name is kept in this browser so checkout can start with it.
export default function NameCertificate({ academy, course, signer }) {
  const id = useId();
  const [name, setName] = useState("");
  function change(value) {
    setName(value);
    try { sessionStorage.setItem(STUDENT_NAME_KEY, value.trim()); } catch { /* private window */ }
  }
  return <div className="ac-cert-wrap">
    <div className="ac-cert" role="img" aria-label={`Sample certificate of completion for ${course}`}>
      <div className="ac-cert-frame" />
      <p className="ac-cert-brand">{academy}</p>
      <p className="ac-cert-title">Certificate</p>
      <p className="ac-cert-line">of completion, proudly presented to</p>
      <p className="ac-cert-name" data-long={name.length > 22 || undefined}>{name.trim() || "Your name"}</p>
      <p className="ac-cert-line">for completing {course}</p>
      <div className="ac-cert-foot"><p><b>{signer}</b>Instructor</p>
        <svg className="ac-seal" viewBox="0 0 100 100">
          <path d="M50 1l7 6 9-3 5 8 9 0 2 9 9 4-1 10 7 6-4 9 4 9-7 6 1 10-9 4-2 9-9 0-5 8-9-3-7 6-7-6-9 3-5-8-9 0-2-9-9-4 1-10-7-6 4-9-4-9 7-6-1-10 9-4 2-9 9 0 5-8 9 3z" fill="currentColor" />
          <circle cx="50" cy="50" r="33" fill="none" stroke="#fff" strokeWidth="1" />
          <path d="M43 38l19 12-19 12z" fill="#fff" />
        </svg>
        <p><b>Sample</b>Yours comes with a link to verify it</p></div>
    </div>
    <label className="ac-cert-field" htmlFor={id}><span>Put your name on it</span>
      <input id={id} value={name} onChange={(event) => change(event.target.value)} maxLength={40} autoComplete="name" placeholder="Type your name" />
    </label>
  </div>;
}
