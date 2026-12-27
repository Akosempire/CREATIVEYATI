"use server";
import { revalidatePath } from "next/cache";
import { createSupabaseServiceClient, getAdminUser } from "@/lib/supabase/server";
import { getBachsConfiguration } from "@/lib/payments/provider";
import { recordActivity } from "@/lib/data/activity";
import { courseFiles, removeFiles, uploadUse } from "@/lib/data/uploads";
import { UUID } from "@/lib/course-workspace";

// price, trash, permanent delete and uploads, straight from the dashboard lists.
// every action answers { ok, error?, message? } so the page can say what happened.

async function context() {
  if (!(await getAdminUser())) throw new Error("Your administrator session expired. Sign in again.");
  const db = createSupabaseServiceClient();
  if (!db) throw new Error("The database is unavailable. Please retry.");
  return db;
}
const fail = (error) => ({ ok: false, error: error?.message || "That did not work. Please retry." });
function refresh() {
  revalidatePath("/admin/courses", "layout");
  revalidatePath("/courses", "layout");
  revalidatePath("/checkout", "layout");
  revalidatePath("/learn", "layout");
  revalidatePath("/academy");
  revalidatePath("/");
}

// ---- price ----
// changes the live course and its private draft together. only the price moves:
// anything else unfinished in the draft stays private.
export async function updateCoursePrice(id, values) {
  try {
    const db = await context();
    if (!UUID.test(id)) throw new Error("Course not found.");
    const isFree = Boolean(values.isFree);
    const minor = (value) => (/^\d{1,9}(\.\d{1,2})?$/.test(String(value).trim()) ? Math.round(Number(value) * 100) : null);
    const price = isFree ? 0 : minor(values.price ?? "");
    const saleText = String(values.salePrice ?? "").trim();
    const sale = isFree || !saleText ? null : minor(saleText);
    if (!isFree && !price) throw new Error("Enter a price above zero, using numbers only.");
    if (!isFree && saleText && sale === null) throw new Error("Enter the sale price using numbers only, or leave it empty.");
    if (sale !== null && (sale <= 0 || sale >= price)) throw new Error("The sale price must be lower than the regular price.");

    const currency = String(values.currency || "").toUpperCase();
    if (currency && !/^[A-Z]{3}$/.test(currency)) throw new Error("Use a three-letter currency, such as NGN.");

    const { data: live, error } = await db.from("courses").select("title,status,is_free,currency,updated_at,sale_starts_at,sale_ends_at").eq("id", id).is("deleted_at", null).maybeSingle();
    if (error || !live) throw new Error("Course not found.");
    if (live.is_free && !isFree && !(await getBachsConfiguration()).ready) throw new Error("Complete the Bachs payment settings before charging for this course.");
    const { data: before } = await db.from("course_workspaces").select("base_updated_at").eq("course_id", id).maybeSingle();
    const inStep = before?.base_updated_at === live.updated_at;

    // dates belong to a sale, so they go when it goes or once it has ended
    const day = (value) => { const date = value ? new Date(value) : null; return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null; };
    const from = values.saleStartsAt === undefined ? live.sale_starts_at : day(values.saleStartsAt);
    const until = values.saleEndsAt === undefined ? live.sale_ends_at : day(values.saleEndsAt);
    if (from && until && new Date(until) <= new Date(from)) throw new Error("The sale must end after it starts.");
    const over = sale === null || (until && new Date(until) <= new Date());
    const starts = over ? null : from, ends = over ? null : until;
    const { data: saved, error: saveError } = await db.from("courses").update({ price_minor: price, discounted_price_minor: sale, currency: currency || live.currency, is_free: isFree, sale_starts_at: starts, sale_ends_at: ends, updated_at: new Date().toISOString() }).eq("id", id).select("updated_at").single();
    if (saveError) throw new Error("The price could not be saved. Please retry.");

    // carry it into the draft, or the next publish would bring the old price back
    let revision = 0, document = null;
    for (let attempt = 0; before && attempt < 3; attempt += 1) {
      const { data: draft } = await db.from("course_workspaces").select("document,revision").eq("course_id", id).maybeSingle();
      if (!draft) break;
      document = { ...draft.document, isFree, priceMinor: price, discountedPriceMinor: sale, currency: currency || live.currency, saleStartsAt: starts || "", saleEndsAt: ends || "" };
      const { data: rows } = await db.from("course_workspaces").update({ document, revision: draft.revision + 1, updated_at: new Date().toISOString(), ...(inStep ? { base_updated_at: saved.updated_at } : {}) }).eq("course_id", id).eq("revision", draft.revision).select("revision");
      if (rows?.length) { revision = rows[0].revision; break; }
      document = null;
    }
    refresh();
    await recordActivity({ title: "Course price changed", description: live.title, href: "/admin/courses", entity: "course" });
    if (before && !revision) return { ok: true, message: "The live price is updated, but the draft was being edited at the same time. Check the price in the editor before you next publish." };
    return { ok: true, revision, document, message: live.status === "published" ? "Price updated on the live site." : "Price saved. It shows once the course is published." };
  } catch (error) { return fail(error); }
}

// ---- trash ----
export async function moveCourse(id, intent) {
  try {
    const db = await context();
    if (!UUID.test(id) || !["delete", "restore"].includes(intent)) throw new Error("Course not found.");
    const [{ data: live }, { data: draft }] = await Promise.all([
      db.from("courses").select("title,updated_at").eq("id", id).maybeSingle(),
      db.from("course_workspaces").select("revision,base_updated_at").eq("course_id", id).maybeSingle(),
    ]);
    if (!live) throw new Error("Course not found.");
    const { data: saved, error } = await db.from("courses").update({ status: intent === "delete" ? "archived" : "draft", deleted_at: intent === "delete" ? new Date().toISOString() : null, scheduled_for: null, updated_at: new Date().toISOString() }).eq("id", id).select("updated_at").single();
    if (error) throw new Error("The course could not be moved. Please retry.");
    if (draft && draft.base_updated_at === live.updated_at) await db.from("course_workspaces").update({ base_updated_at: saved.updated_at, revision: draft.revision + 1 }).eq("course_id", id).eq("revision", draft.revision);
    refresh();
    await recordActivity({ title: intent === "delete" ? "Course moved to trash" : "Course restored", description: live.title, href: "/admin/courses", entity: "course" });
    return { ok: true, message: intent === "delete" ? "Moved to trash." : "Restored as a private draft. Publish it to put it back on the site." };
  } catch (error) { return fail(error); }
}

// for good: the course, its lessons and its files. never once someone has joined
// or paid, because their receipts, progress and certificates hang off it.
export async function deleteCourseForever(id) {
  try {
    const db = await context();
    if (!UUID.test(id)) throw new Error("Course not found.");
    const { data: course } = await db.from("courses").select("title,deleted_at").eq("id", id).maybeSingle();
    if (!course) throw new Error("Course not found.");
    if (!course.deleted_at) throw new Error("Move the course to trash first.");
    const count = async (table) => {
      const { count: total, error } = await db.from(table).select("id", { count: "exact", head: true }).eq("course_id", id);
      if (error) throw new Error("Student records could not be checked, so nothing was deleted. Please retry.");
      return total || 0;
    };
    const [orders, students, certificates] = await Promise.all([count("orders"), count("enrolments"), count("certificates")]);
    if (orders || students || certificates) throw new Error("People have joined or ordered this course, so it can’t be deleted for good. It stays in Trash, hidden from the site, and keeps their receipts and certificates safe.");
    const files = await courseFiles(db, id);
    const { error } = await db.from("courses").delete().eq("id", id).not("deleted_at", "is", null);
    if (error) throw new Error("The course could not be deleted. Nothing was removed.");
    const left = await removeFiles(files);
    refresh();
    await recordActivity({ title: "Course deleted", description: course.title, href: "/admin/courses", entity: "course" });
    return { ok: true, message: left ? `Course deleted, but ${left} of its files could not be removed from storage.` : "Course and its files deleted." };
  } catch (error) { return fail(error); }
}

// ---- uploads ----
export async function deleteUpload(courseId, bucket, key) {
  try {
    const db = await context();
    if (!UUID.test(courseId) || String(key).includes("..") || !(key.startsWith(`${courseId}/`) || (bucket === "project-covers" && key.startsWith(`courses/${courseId}/`)))) throw new Error("File not found.");
    const file = (await courseFiles(db, courseId)).find((item) => item.bucket === bucket && item.key === key);
    if (!file) throw new Error("That file is already gone. Refresh the page.");
    // checked again here: the page may have been open for a while
    const use = (await uploadUse(db, [courseId])).get(key);
    if (use) throw new Error(`“${use.title}” is using this file. Remove or replace it there first.`);
    if (await removeFiles([file])) throw new Error("The file could not be removed from storage. Please retry.");
    await db.from("media_assets").delete().eq("course_id", courseId).eq("storage_key", key);
    revalidatePath("/admin/courses/uploads");
    await recordActivity({ title: "Upload deleted", description: key.split("/").pop(), href: "/admin/courses/uploads", entity: "course" });
    return { ok: true, message: "File deleted." };
  } catch (error) { return fail(error); }
}

// ---- portfolio projects ----
export async function deleteProject(id) {
  try {
    const db = await context();
    const { data: project, error: readError } = await db.from("videos").select("*").eq("id", id).maybeSingle();
    if (readError || !project) throw new Error("Project not found.");
    const { error } = await db.from("videos").delete().eq("id", id);
    if (error) throw new Error("The project could not be deleted. Please retry.");
    const marker = "/storage/v1/object/public/project-covers/";
    const urls = [project.cover_image_url, project.mobile_cover_image_url, ...Object.values(project.cover_variants || {}), ...Object.values(project.mobile_cover_variants || {})];
    const keys = [project.cover_image_storage_key, project.mobile_cover_storage_key, ...urls.map((url) => (String(url || "").includes(marker) ? decodeURIComponent(String(url).split(marker)[1].split("?")[0]) : ""))].filter((key) => key && !key.includes(".."));
    await removeFiles([...new Set(keys)].map((key) => ({ bucket: "project-covers", key })));
    for (const path of ["/", "/services", "/about", "/academy", "/admin/videos", `/work/${project.slug}`]) revalidatePath(path);
    await recordActivity({ title: "Project deleted", description: project.title, href: "/admin/videos", entity: "video" });
    return { ok: true, message: "Project deleted." };
  } catch (error) { return fail(error); }
}
