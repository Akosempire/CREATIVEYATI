"use client";
import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/Components/FormControls";
import { notify } from "@/Components/ToastHost";
import { updateCoursePrice } from "@/app/admin/library-actions";

// the price, changed from the course list. it goes to the live site on save.
export default function CoursePriceEditor({ course }) {
  const dialog = useRef(null), id = useId(), router = useRouter();
  const start = () => ({ isFree: course.isFree, price: course.priceMinor ? String(course.priceMinor / 100) : "", salePrice: course.discountedPriceMinor == null ? "" : String(course.discountedPriceMinor / 100) });
  const [values, setValues] = useState(start), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value.replace(/[,\s]/g, "") });
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const result = await updateCoursePrice(course.id, values);
      if (!result.ok) { setError(result.error); return; }
      dialog.current?.close(); notify(result.message); router.refresh();
    } catch { setError("The connection dropped. Refresh the page to see if the price was saved."); }
    finally { setBusy(false); }
  }
  return <>
    <Button type="button" variant="secondary" aria-label={`Edit price of ${course.title}`} onClick={() => { setValues(start()); setError(""); dialog.current?.showModal(); }}>Edit price</Button>
    <dialog ref={dialog} className="admin-dialog" aria-labelledby={id} onCancel={(event) => { if (busy) event.preventDefault(); }}>
      <form onSubmit={save}>
        <h2 id={id}>Edit price</h2>
        <p>{course.status === "published" ? "The new price shows on the website and at checkout as soon as you save." : "This course is not on the website yet. The price shows once you publish it."}</p>
        {!values.isFree && <>
          <label className="admin-dialog-field">Price ({course.currency})<Input inputMode="decimal" value={values.price} onChange={set("price")} autoComplete="off" required /></label>
          <label className="admin-dialog-field">Sale price ({course.currency}), optional<Input inputMode="decimal" value={values.salePrice} onChange={set("salePrice")} autoComplete="off" /></label>
          {values.salePrice && (course.saleStartsAt || course.saleEndsAt) && <p>This sale has start or end dates. Change them in Edit, under Pricing.</p>}
        </>}
        <label className="admin-dialog-check"><input type="checkbox" checked={values.isFree} onChange={set("isFree")} />Make this course free</label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="admin-dialog-actions">
          <Button type="button" variant="secondary" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save price"}</Button>
        </div>
      </form>
    </dialog>
  </>;
}
