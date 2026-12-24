import { createSupabaseAuthClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { quoteCourse, QuoteError } from "@/lib/payments/quote";
import { ensureStudentProfile } from "@/lib/auth/student-profile";
import { normalizeEmail } from "@/lib/auth/code-cooldown";

const fail = (error, status, extra = {}) => Response.json({ error, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

// opens the buyer's account as part of checkout, so paying is one step. only a
// paid course can do this; every other sign-up still verifies its email first.
export async function POST(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  let originHost = "";
  try { originHost = new URL(origin).host; } catch { /* missing or malformed */ }
  if (!originHost || originHost !== host) return fail("Reload this page and try again.", 403);

  const body = await request.json().catch(() => ({}));
  const fullName = String(body.fullName || "").trim();
  const email = normalizeEmail(body.email);
  const password = String(body.password || "");
  // hidden from people; only form-filling bots complete it
  if (body.website) return fail("Your account could not be created.", 400);
  if (!fullName || fullName.length > 120) return fail("Enter your full name.", 400);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address.", 400);
  if (password.length < 8 || password.length > 72) return fail("Use a password of 8 to 72 characters.", 400);

  try {
    const quote = await quoteCourse(String(body.courseId || ""));
    if (quote.salePrice <= 0) return fail("Create an account to enroll in this free course.", 400);
  } catch (error) {
    return fail(error instanceof QuoteError ? error.message : "The course could not be loaded.", error instanceof QuoteError ? error.status : 500);
  }

  const service = createSupabaseServiceClient();
  const supabase = await createSupabaseAuthClient();
  if (!service || !supabase) return fail("Accounts are temporarily unavailable. Please try again.", 503);

  const { error: createError } = await service.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name: fullName },
    app_metadata: { needs_email_confirmation: true },
  });
  const exists = ["email_exists", "user_already_exists"].includes(createError?.code);
  if (createError && !exists) {
    console.error("checkout.account_failed", { code: createError.code, status: createError.status });
    if (createError.code === "weak_password") return fail("Choose a stronger password with upper and lowercase letters, numbers and symbols.", 400);
    return fail("Your account could not be created. Please try again.", 502);
  }
  // someone retrying a payment types the same details again, so let them through
  const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
    if (exists) return fail("This email already has an account. Log in to continue.", 409, { login: true });
    console.error("checkout.sign_in_failed", { code: signInError.code, status: signInError.status });
    return fail("Your account is ready. Log in to continue to payment.", 409, { login: true });
  }
  await ensureStudentProfile(data.user);
  return Response.json({ ok: true, email: data.user.email }, { headers: { "Cache-Control": "no-store" } });
}
