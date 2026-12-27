"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/Components/FormControls";
import ConfirmAction from "@/Components/ConfirmAction";
import { duplicateWorkspace } from "@/app/admin/course-workspace-actions";
import { deleteCourseForever, moveCourse } from "@/app/admin/library-actions";
import { notify } from "@/Components/ToastHost";

export default function CourseRowActions({ courseId, title, deleted }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function duplicate() {
    if (!window.confirm("Create a private duplicate of this course and its media?")) return;
    setBusy(true);
    try {
      const result = await duplicateWorkspace(courseId);
      if (!result.ok) { notify(result.error, "error"); return; }
      notify("Course duplicated.");
      router.push(`/admin/courses/${result.id}/edit`);
      router.refresh();
    } finally { setBusy(false); }
  }
  if (deleted) return <>
    <ConfirmAction label="Restore" title={`Restore ${title}?`} variant="secondary" action={moveCourse} args={[courseId, "restore"]}><p>It comes back as a private draft. Publish it to put it on the website again.</p></ConfirmAction>
    <ConfirmAction label="Delete forever" title={`Delete ${title} forever?`} word="DELETE" action={deleteCourseForever} args={[courseId]}><p>This removes the course, its lessons and all its uploaded videos, PDFs and pictures. It cannot be undone.</p></ConfirmAction>
  </>;
  return <>
    <Button variant="ghost" disabled={busy} onClick={duplicate}>{busy ? "Working…" : "Duplicate"}</Button>
    <ConfirmAction label="Delete" title={`Delete ${title}?`} action={moveCourse} args={[courseId, "delete"]}><p>It leaves the website now and moves to Trash, where you can restore it or delete it forever. Student records are kept.</p></ConfirmAction>
  </>;
}
