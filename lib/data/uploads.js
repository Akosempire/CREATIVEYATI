import "server-only";
import { createSupabaseServiceClient, getAdminUser } from "@/lib/supabase/server";
import { r2Delete } from "@/lib/r2";

// ---- what is stored ----
// r2 holds lesson videos; supabase holds everything else, in folders by course id
const R2 = "cloudflare-r2";
const FOLDERS = [["course-videos", (id) => id, "Video"], ["course-resources", (id) => id, "PDF"], ["course-posters", (id) => id, "Lesson picture"], ["project-covers", (id) => `courses/${id}`, "Course cover"]];

async function walk(db, bucket, folder, depth = 0) {
  const found = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await db.storage.from(bucket).list(folder, { limit: 100, offset });
    if (error) return found;
    for (const item of data) {
      if (item.id) found.push({ bucket, key: `${folder}/${item.name}`, size: Number(item.metadata?.size) || 0, date: item.created_at });
      else if (depth < 3) found.push(...await walk(db, bucket, `${folder}/${item.name}`, depth + 1));
    }
    if (data.length < 100) return found;
  }
}

export async function courseFiles(db, courseId) {
  const [{ data: assets, error }, ...lists] = await Promise.all([
    db.from("media_assets").select("bucket,storage_key,original_filename,file_size,created_at,asset_type").eq("course_id", courseId),
    ...FOLDERS.map(async ([bucket, folder, kind]) => (await walk(db, bucket, folder(courseId))).map((file) => ({ ...file, kind }))),
  ]);
  if (error) throw new Error("The list of uploads could not be loaded. Please retry.");
  const videos = (assets || []).filter((asset) => asset.bucket === R2).map((asset) => ({ bucket: R2, key: asset.storage_key, kind: "Video", name: asset.original_filename, size: Number(asset.file_size) || 0, date: asset.created_at }));
  return [...videos, ...lists.flat()];
}

// ---- who uses it ----
// key -> { title, lessonId, where }. the live course first, then the private draft
export async function uploadUse(db, courseIds) {
  const use = new Map();
  if (!courseIds.length) return use;
  const [courses, drafts, lessons, resources] = await Promise.all([
    db.from("courses").select("id,title,cover_image_url,og_image_url").in("id", courseIds),
    db.from("course_workspaces").select("course_id,document").in("course_id", courseIds),
    db.from("course_lessons").select("id,title,storage_key,poster_storage_key,status").in("course_id", courseIds),
    db.from("course_resources").select("title,storage_key,archived").in("course_id", courseIds),
  ]);
  // guessing here could delete a video someone is watching
  if (courses.error || drafts.error || lessons.error || resources.error) throw new Error("What uses each file could not be checked. Please retry.");
  const mark = (key, title, where) => { if (key && !use.has(key)) use.set(key, { title: title || "Untitled", where }); };
  const cover = (url) => { const at = String(url || "").indexOf("/project-covers/"); return at < 0 ? "" : decodeURIComponent(String(url).slice(at + 16).split("?")[0]); };
  for (const lesson of lessons.data) if (lesson.status !== "archived") { mark(lesson.storage_key, lesson.title, "live"); mark(lesson.poster_storage_key, lesson.title, "live"); }
  for (const item of resources.data) if (!item.archived) mark(item.storage_key, item.title, "live");
  for (const course of courses.data) { mark(cover(course.cover_image_url), course.title, "live"); mark(cover(course.og_image_url), course.title, "live"); }
  for (const { document } of drafts.data) {
    mark(cover(document.coverImageUrl), document.title, "draft");
    for (const item of document.materials || []) mark(item.storageKey, item.title, "draft");
    for (const lesson of (document.sections || []).flatMap((section) => section.lessons || [])) {
      mark(lesson.storageKey, lesson.title, "draft");
      mark(lesson.posterStorageKey, lesson.title, "draft");
      for (const item of lesson.resources || []) mark(item.storageKey, item.title, "draft");
    }
  }
  return use;
}

// answers how many could not be removed
export async function removeFiles(files) {
  const db = createSupabaseServiceClient();
  let left = 0;
  for (const bucket of new Set(files.map((file) => file.bucket))) {
    const keys = files.filter((file) => file.bucket === bucket).map((file) => file.key);
    if (bucket === R2) {
      for (const key of keys) try { await r2Delete(key); } catch { left += 1; }
    } else for (let at = 0; at < keys.length; at += 100) {
      const part = keys.slice(at, at + 100);
      const { error } = await db.storage.from(bucket).remove(part);
      if (error) left += part.length;
    }
  }
  return left;
}

export async function getUploads() {
  if (!(await getAdminUser())) return [];
  const db = createSupabaseServiceClient();
  const { data: courses, error } = await db.from("courses").select("id,title,deleted_at").order("display_order");
  if (error) throw new Error("Uploads could not be loaded. Please retry.");
  const [use, ...files] = await Promise.all([uploadUse(db, courses.map((course) => course.id)), ...courses.map((course) => courseFiles(db, course.id))]);
  return files.flatMap((list, index) => list.map((file) => ({ ...file, courseId: courses[index].id, course: courses[index].title, trashed: Boolean(courses[index].deleted_at), use: use.get(file.key) || null })))
    .sort((a, b) => Boolean(a.use) - Boolean(b.use) || b.size - a.size);
}
