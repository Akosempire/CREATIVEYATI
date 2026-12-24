import { NextResponse } from "next/server";
import { createSupabaseServiceClient, getStudentUser } from "@/lib/supabase/server";
import { readEmailConfirmationToken } from "@/lib/auth/email-confirmation";

export async function GET(request) {
  const url = new URL(request.url);
  const claim = readEmailConfirmationToken(url.searchParams.get("token"));
  const service = createSupabaseServiceClient();
  const signedIn = await getStudentUser();
  const go = (kind, text) => NextResponse.redirect(new URL(`${signedIn ? "/learn" : "/login"}?${kind}=${encodeURIComponent(text)}`, url.origin), { headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  if (!claim || !service) return go("error", "This confirmation link is invalid or expired. Your course access is not affected.");
  const { data, error } = await service.auth.admin.getUserById(claim.id);
  // a changed address makes an older link meaningless
  if (error || data?.user?.email !== claim.email) return go("error", "This confirmation link no longer matches your account. Your course access is not affected.");
  const { error: saveError } = await service.auth.admin.updateUserById(claim.id, { app_metadata: { needs_email_confirmation: false } });
  if (saveError) return go("error", "Your email could not be confirmed just now. Please open the link again later.");
  return go("message", "Your email is confirmed.");
}
