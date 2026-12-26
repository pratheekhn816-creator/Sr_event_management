import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { after, NextResponse } from "next/server";
import { enquirySchema } from "@/lib/enquiry";
import { SUPABASE_URL } from "@/lib/env";
import { sendEnquiryEmails } from "@/lib/email";

const fail = (error: string, status: number, fields?: Record<string, string>) =>
  NextResponse.json({ ok: false, error, fields }, { status });

export async function POST(req: Request) {
  // Same-origin JSON only.
  const origin = req.headers.get("origin");
  if (!origin || URL.parse(origin)?.host !== req.headers.get("host")) return fail("Request not allowed.", 403);
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail("Unsupported request.", 415);

  const raw = await req.text();
  if (raw.length > 10_000) return fail("Request too large.", 413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return fail("Invalid request.", 400); }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return fail("Please check the highlighted fields.", 422, fields);
  }

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const salt = process.env.IP_HASH_SALT;
  if (!SUPABASE_URL || !key || !salt)
    return fail("Online enquiries are not set up yet. Please send it on WhatsApp.", 503);

  const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const ipHash = createHash("sha256").update(salt + ip).digest("hex");

  const data: Record<string, unknown> = { ...parsed.data };
  delete data.website; delete data.elapsed_ms;

  const supabase = createClient(SUPABASE_URL, key, { auth: { persistSession: false } });
  const { data: reference, error } = await supabase.rpc("submit_enquiry", { p: data, p_ip_hash: ipHash });
  if (error || !reference) {
    if (error?.message.includes("RATE_LIMIT"))
      return fail("Too many enquiries. Please call or WhatsApp us instead.", 429);
    console.error("submit_enquiry", error?.message);
    return fail("We could not save your enquiry. Please try again or WhatsApp us.", 500);
  }

  after(() => sendEnquiryEmails(data as Record<string, string>, reference as string));
  return NextResponse.json({ ok: true, reference }, { status: 201 });
}
