import { PageHeader } from "@/Components/DashboardPageShell";
import Link from "next/link";
import { notFound } from "next/navigation";
import ConfirmAction from "@/Components/ConfirmAction";
import { deleteProject } from "@/app/admin/library-actions";
import VideoForm from "@/Components/VideoForm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { saveVideo } from "@/app/admin/actions";
export default async function EditVideo({ params }) { const { id } = await params; const supabase = await createSupabaseServerClient(); const [{ data: video }, { data: categories = [] }] = await Promise.all([supabase.from("videos").select("*").eq("id", id).maybeSingle(), supabase.from("categories").select("id,name").order("display_order")]); if (!video) notFound(); return <><PageHeader title={<>Edit video</>} eyebrow={<>VIDEOS</>} actions={<><Link href="/admin/videos">Back to videos</Link><ConfirmAction label="Delete project" title={`Delete ${video.title}?`} action={deleteProject} args={[id]} goTo="/admin/videos"><p>It leaves the website and its uploaded cover is removed. The video itself stays on YouTube or Google Drive. This cannot be undone.</p></ConfirmAction></>}/><VideoForm video={video} categories={categories} action={saveVideo} /></>; }
