import Link from "next/link";
import Badge from "@/Components/Badge";
import ConfirmAction from "@/Components/ConfirmAction";
import DataTable from "@/Components/DataTable";
import { PageHeader } from "@/Components/DashboardPageShell";
import { deleteUpload } from "@/app/admin/library-actions";
import { getUploads } from "@/lib/data/uploads";

const size = (bytes) => bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;

export default async function UploadsPage() {
  const files = await getUploads();
  const spare = files.filter((file) => !file.use);
  return <>
    <PageHeader title="Uploads" eyebrow="COURSES" description="Every video, PDF and picture uploaded to your courses." />
    <nav className="admin-subnav"><Link href="/admin/courses">All courses</Link><Link href="/admin/courses?view=trash">Trash</Link><Link href="/admin/courses/uploads" aria-current="page">Uploads</Link></nav>
    <p className="status-note">{spare.length ? `${spare.length} ${spare.length === 1 ? "file is" : "files are"} not used by any lesson, taking up ${size(spare.reduce((sum, file) => sum + file.size, 0))}. You can delete ${spare.length === 1 ? "it" : "them"} here.` : "Every file here is used by a course."} To delete a file that is in use, remove it from its lesson first, then publish.</p>
    <DataTable label="Uploads" emptyTitle="No uploads yet" emptyDescription="Files you add to a course show up here."><div><b>File</b><b>Type</b><b>Course</b><b>Size</b><b>Status</b><b>Actions</b></div>{files.map((file) => {
      const name = file.name || file.use?.title || file.key.split("/").pop();
      const view = file.kind === "Course cover" ? null : `/api/admin/${file.kind === "PDF" ? "course-draft-resource?" : `course-draft-media?kind=${file.kind === "Video" ? "video" : "poster"}&`}courseId=${file.courseId}&key=${encodeURIComponent(file.key)}`;
      return <div key={`${file.bucket}/${file.key}`}>
        <span className="upload-name"><strong>{name}</strong>{file.use && <small>{file.use.where === "live" ? "Used in" : "Used in the draft of"} {file.use.title}</small>}{file.date && <small>Added {new Date(file.date).toLocaleDateString("en-NG")}</small>}</span>
        <span>{file.kind}</span><span>{file.course}{file.trashed ? " (in trash)" : ""}</span><span>{size(file.size)}</span>
        <Badge tone={file.use ? "success" : "neutral"}>{file.use ? "In use" : "Not used"}</Badge>
        <span className="course-row-actions">{view && <a className="inline-link" href={view} target="_blank" rel="noreferrer">Open</a>}{file.use ? !file.trashed && <Link className="inline-link" href={`/admin/courses/${file.courseId}/edit?step=${file.kind === "Course cover" ? "details" : "curriculum"}`}>Edit course</Link> : <ConfirmAction label="Delete" title={`Delete ${name}?`} action={deleteUpload} args={[file.courseId, file.bucket, file.key]}><p>The file is removed from storage for good. If you later restore an older version of this course that used it, it will be missing there.</p></ConfirmAction>}</span>
      </div>;
    })}</DataTable>
  </>;
}
