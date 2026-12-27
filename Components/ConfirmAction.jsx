"use client";
import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/Components/FormControls";
import { notify } from "@/Components/ToastHost";

// a button that asks first, runs a server action, then says what happened.
// `word` has to be typed before anything that can't be undone.
export default function ConfirmAction({ label, title, children, action, args = [], word = "", variant = "danger", goTo = "", cancel = "Cancel" }) {
  const dialog = useRef(null), id = useId(), router = useRouter();
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [typed, setTyped] = useState("");
  async function run(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const result = await action(...args);
      if (!result?.ok) { setError(result?.error || "That did not work. Please retry."); return; }
      dialog.current?.close();
      notify(result.message);
      if (goTo) router.push(goTo);
      router.refresh();
    } catch { setError("The connection dropped. Refresh the page to see if it went through."); }
    finally { setBusy(false); }
  }
  return <>
    <Button type="button" variant={variant} aria-label={title} onClick={() => { setError(""); setTyped(""); dialog.current?.showModal(); }}>{label}</Button>
    <dialog ref={dialog} className="admin-dialog" aria-labelledby={id} onCancel={(event) => { if (busy) event.preventDefault(); }}>
      <form onSubmit={run}>
        <h2 id={id}>{title}</h2>
        {children}
        {word && <label className="admin-dialog-field">Type {word} to confirm<Input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" /></label>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="admin-dialog-actions">
          <Button type="button" variant="secondary" disabled={busy} onClick={() => dialog.current?.close()}>{cancel}</Button>
          <Button type="submit" variant={variant} disabled={busy || (word && typed.trim().toUpperCase() !== word)}>{busy ? "Working…" : label}</Button>
        </div>
      </form>
    </dialog>
  </>;
}
