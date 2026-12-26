import "server-only";
import { defaultSettings } from "./content";

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function send(to: string, subject: string, html: string, replyTo?: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html, reply_to: replyTo }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
}

const card = (title: string, body: string) =>
  `<div style="background:#000;padding:24px;font-family:Arial,sans-serif"><div style="max-width:520px;margin:auto;background:#101014;border:1px solid #D4AF37;border-radius:14px;padding:24px;color:#fff"><h2 style="color:#D4AF37;margin-top:0">${title}</h2>${body}<p style="color:#aaa;font-size:12px">SR Events – Shree Rama, Chikkamagaluru</p></div></div>`;

/** Best effort: the enquiry is already stored, so a mail failure is only logged. */
export async function sendEnquiryEmails(e: Record<string, string>, reference: string) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return;
  const rows = [["Reference", reference], ["Name", e.full_name], ["Phone", e.phone], ["Email", e.email || "-"],
    ["Event", e.category], ["Date", e.event_date], ["Preferred time", e.event_time], ["Location", e.location], ["Budget", e.budget_range],
    ["Requirements", e.requirements], ["Message", e.message || "-"]]
    .map(([k, v]) => `<p><b style="color:#00A3FE">${k}:</b> ${esc(v)}</p>`).join("");
  const jobs: Promise<void>[] = [];
  const notificationEmail = process.env.ENQUIRY_NOTIFY_EMAIL || defaultSettings.email;
  if (notificationEmail)
    jobs.push(send(notificationEmail, `New enquiry ${reference}: ${e.category}`, card("New enquiry", rows), e.email || undefined));
  // The acknowledgement carries no visitor-typed text, so it cannot be used to relay spam.
  if (e.email)
    jobs.push(send(e.email, `We received your enquiry (${reference})`,
      card("Thank you for your enquiry", `<p>Your reference is <b>${reference}</b>. Our team will contact you.</p><p><b>This is not a confirmed booking.</b></p>`)));
  for (const r of await Promise.allSettled(jobs)) if (r.status === "rejected") console.error("email", r.reason);
}
