import "server-only";
import { getServiceEmailSettings } from "@/lib/data/settings";
import { sendbyteMessage } from "@/lib/email/sendbyte";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character]);
}

async function senderSettings() {
  const settings = await getServiceEmailSettings();
  if (!settings.enabled) throw new Error("Email delivery is disabled.");
  if (!settings.fromEmail || !settings.recipientEmail) throw new Error("Email delivery settings are incomplete.");
  return settings;
}

function formatFrom(settings, fallbackName) {
  return `${settings.fromName || fallbackName} <${settings.fromEmail}>`;
}

export async function sendEnquiryNotification(enquiry) {
  const settings = await senderSettings();
  const lines = [
    ["Name", enquiry.name], ["Email", enquiry.email], ["Phone", enquiry.phone], ["Company", enquiry.company],
    ["Project type", enquiry.projectType], ["Budget", enquiry.budget], ["Timeline", enquiry.timeline],
  ].filter(([, value]) => value);
  const text = `${lines.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nMessage:\n${enquiry.message}`;
  const html = `<h2>New portfolio enquiry</h2>${lines.map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join("")}<p><strong>Message:</strong></p><p>${escapeHtml(enquiry.message).replace(/\n/g, "<br>")}</p>`;
  return sendbyteMessage({
    from: formatFrom(settings, "Portfolio enquiry"),
    to: settings.recipientEmail,
    replyTo: enquiry.email,
    subject: `New portfolio enquiry from ${enquiry.name}`,
    text,
    html,
  });
}

export async function sendSettingsTestEmail() {
  const settings = await senderSettings();
  return sendbyteMessage({
    from: formatFrom(settings, "Portfolio"),
    to: settings.recipientEmail,
    subject: "CreativeYati email delivery test",
    text: "Your portfolio email delivery settings are working.",
    html: "<p>Your portfolio email delivery settings are working.</p>",
  });
}

export async function sendSignupNotification({ name, email, newsletter }) {
  const settings = await senderSettings();
  const when = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date());
  const lines = [["Name", name || "Not given"], ["Email", email], ["Newsletter", newsletter ? "Yes" : "No"], ["Verified", when]];
  return sendbyteMessage({
    from: formatFrom(settings, "AI Video Creator"),
    to: settings.recipientEmail,
    subject: `New student sign-up: ${name || email}`,
    text: lines.map(([label, value]) => `${label}: ${value}`).join("\n"),
    html: `<h2>New student sign-up</h2>${lines.map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join("")}`,
  });
}

export async function sendCourseConfirmation({ email, courseTitle, reference, amount, currency }) {
  const settings = await senderSettings();
  const formatted = new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(Number(amount || 0) / 100);
  const learnUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "https://aivideocreator.cv"}/learn`;
  return sendbyteMessage({
    from: formatFrom(settings, "CreativeYati"),
    to: email,
    subject: `Course access confirmed: ${courseTitle}`,
    text: `Your payment for ${courseTitle} has been verified.\nOrder: ${reference}\nAmount: ${formatted}\n\nOpen your learning area: ${learnUrl}`,
    html: `<h2>Course access confirmed</h2><p>Your payment for <strong>${escapeHtml(courseTitle)}</strong> has been verified.</p><p>Order: ${escapeHtml(reference)}<br>Amount: ${escapeHtml(formatted)}</p><p><a href="${escapeHtml(learnUrl)}">Open your learning area</a></p>`,
  });
}

export async function sendCheckoutWelcome({ email, name, courseTitle, reference, amount, currency, courseUrl, confirmUrl, community }) {
  const settings = await senderSettings();
  const paid = new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(Number(amount || 0) / 100);
  const hello = name ? `Hi ${name},` : "Hi,";
  const groups = [["Join the WhatsApp group", community?.whatsapp], ["Join the Telegram group", community?.telegram]].filter(([, url]) => url);
  const link = (label, url) => `<p><a href="${escapeHtml(url)}">${escapeHtml(label)}</a></p>`;
  return sendbyteMessage({
    from: formatFrom(settings, "AI Video Creator"),
    to: email,
    subject: `Your course is open: ${courseTitle}`,
    text: `${hello}\n\nYour payment is confirmed and ${courseTitle} is in your dashboard.\n\nOpen your course: ${courseUrl}\n${groups.map(([label, url]) => `${label}: ${url}\n`).join("")}\nPlease confirm this is your email address: ${confirmUrl}\nYou can keep learning in the meantime.\n\nOrder: ${reference}\nAmount: ${paid}`,
    html: `<p>${escapeHtml(hello)}</p><p>Your payment is confirmed and <strong>${escapeHtml(courseTitle)}</strong> is in your dashboard.</p>${link("Open your course", courseUrl)}${groups.map(([label, url]) => link(label, url)).join("")}<p>Please confirm this is your email address. You can keep learning in the meantime.</p>${link("Confirm my email", confirmUrl)}<p>Order: ${escapeHtml(reference)}<br>Amount: ${escapeHtml(paid)}</p>`,
  });
}
