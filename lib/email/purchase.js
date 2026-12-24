import "server-only";
import { sendCheckoutWelcome, sendCourseConfirmation } from "@/lib/email/delivery";
import { emailConfirmationToken, needsEmailConfirmation } from "@/lib/auth/email-confirmation";

// one email per purchase. buyers who opened their account at checkout get the
// confirm link with it; a failed send must never undo a payment.
export async function sendPurchaseEmail({ service, user, order, queued = false }) {
  if (!user?.email) return;
  const { data: course } = await service.from("courses").select("title,slug").eq("id", order.course_id).maybeSingle();
  const purchase = { email: user.email, courseTitle: course?.title || "your course", reference: order.reference, amount: order.amount_minor, currency: order.currency };
  try {
    if (needsEmailConfirmation(user)) {
      const { data: community } = await service.from("course_communities").select("name,whatsapp,telegram").eq("course_id", order.course_id).eq("enabled", true).maybeSingle();
      const site = process.env.NEXT_PUBLIC_SITE_URL || "https://aivideocreator.cv";
      await sendCheckoutWelcome({ ...purchase, name: user.user_metadata?.full_name || "", courseUrl: `${site}/learn/${encodeURIComponent(course?.slug || "")}`, confirmUrl: `${site}/auth/confirm-email?token=${encodeURIComponent(emailConfirmationToken(user))}`, community });
    } else if (!queued) await sendCourseConfirmation(purchase);
  } catch (error) { console.error("purchase.email_failed", { reference: order.reference, message: error?.message || "unknown" }); }
}
