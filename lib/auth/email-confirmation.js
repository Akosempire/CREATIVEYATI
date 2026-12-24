import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// checkout accounts work before the inbox is confirmed; the buyer confirms from
// a signed link sent after payment. nothing in the course waits on it.
const LIFETIME = 30 * 24 * 60 * 60 * 1000;

function secret() { return process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY; }
function sign(payload) { return createHmac("sha256", secret()).update("confirm-email:" + payload).digest("hex"); }

export function needsEmailConfirmation(user) { return user?.app_metadata?.needs_email_confirmation === true; }

export function emailConfirmationToken(user) {
  const payload = Buffer.from(JSON.stringify({ id: user.id, email: user.email, expires: Date.now() + LIFETIME })).toString("base64url");
  return payload + "." + sign(payload);
}

export function readEmailConfirmationToken(token) {
  const [payload, signature] = String(token || "").split(".");
  if (!secret() || !payload || !signature) return null;
  const expected = Buffer.from(sign(payload)), actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try { const data = JSON.parse(Buffer.from(payload, "base64url").toString()); return data.expires > Date.now() ? data : null; }
  catch { return null; }
}
