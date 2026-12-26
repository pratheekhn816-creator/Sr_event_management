"use client";
import { useRef, useState } from "react";
import { budgetRanges } from "@/lib/content";
import { currentTimeIST, enquirySchema, todayIST } from "@/lib/enquiry";
import { waLink } from "@/lib/whatsapp";

type Errors = Record<string, string>;

export default function EnquiryForm({ services, initial, whatsapp }: { services: { slug: string; name: string }[]; initial: string; whatsapp: string }) {
  const [slug, setSlug] = useState(initial);
  const [eventDate, setEventDate] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<{ busy?: boolean; error?: string; reference?: string; wa?: string }>({});
  const started = useRef(0);
  const options = [...services, { slug: "rentals", name: "Event Rental Materials" }, { slug: "other", name: "Other event" }];

  const read = (form: HTMLFormElement) => {
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const category = options.find((o) => o.slug === f.service_slug)?.name ?? "";
    return { ...f, category, elapsed_ms: started.current ? Date.now() - started.current : 0 };
  };
  const message = (d: Record<string, unknown>, ref?: string) =>
    [`Hello SR Events, I would like to enquire about ${d.category || "an event"}.`, ref && `Reference: ${ref}`,
      d.full_name && `Name: ${d.full_name}`, d.phone && `Phone: ${d.phone}`, d.email && `Email: ${d.email}`,
      d.event_date && `Date: ${d.event_date}`, d.event_time && `Preferred time: ${d.event_time}`,
      d.location && `Location: ${d.location}`, d.budget_range && `Budget: ${d.budget_range}`,
      d.requirements && `Requirements: ${d.requirements}`, d.message && `Message: ${d.message}`].filter(Boolean).join("\n");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = read(form);
    const check = enquirySchema.safeParse(data);
    if (!check.success) {
      const next = Object.fromEntries(check.error.issues.map((i) => [String(i.path[0]), i.message]));
      setErrors(next);
      setStatus({ error: next.elapsed_ms ?? "Please check the highlighted fields." });
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }
    setErrors({}); setStatus({ busy: true });
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const out = await res.json();
      if (res.ok && out.ok) setStatus({ reference: out.reference, wa: waLink(whatsapp, message(data, out.reference)) });
      else { setErrors(out.fields ?? {}); setStatus({ error: out.error, wa: waLink(whatsapp, message(data)) }); }
    } catch {
      setStatus({ error: "Network problem. Your enquiry was not sent.", wa: waLink(whatsapp, message(data)) });
    }
  }

  if (status.reference)
    return (
      <div className="glass rounded-3xl p-8 text-center" role="status">
        <h2 className="gold-text text-3xl">Enquiry received</h2>
        <p className="mt-3">Your reference is <b>{status.reference}</b>.</p>
        <p className="mt-2 text-white/75">This is not a confirmed booking. Our team will contact you to discuss availability and details.</p>
        <a className="btn btn-gold mt-6" href={status.wa} target="_blank" rel="noopener noreferrer">Send request to WhatsApp</a>
      </div>
    );

  const field = (name: string, label: string, el: (p: object) => React.ReactNode, full = false) => (
    <label className={`block text-sm ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-white/80">{label}</span>
      {el({ name, id: name, className: "field", "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `${name}-err` : undefined })}
      {errors[name] && <span id={`${name}-err`} className="mt-1 block text-rose">{errors[name]}</span>}
    </label>
  );

  return (
    <form onSubmit={submit} onFocus={() => { started.current ||= Date.now(); }} noValidate className="glass grid gap-4 rounded-3xl p-5 sm:grid-cols-2 sm:p-8">
      {field("full_name", "Full name", (p) => <input {...p} autoComplete="name" />)}
      {field("phone", "Phone number", (p) => <input {...p} type="tel" autoComplete="tel" />)}
      {field("email", "Email (optional)", (p) => <input {...p} type="email" autoComplete="email" />)}
      {field("service_slug", "Event category", (p) => (
        <select {...p} value={slug} onChange={(e) => setSlug(e.target.value)}>
          <option value="">Choose…</option>
          {options.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
        </select>
      ))}
      {errors.category && <p className="text-sm text-rose sm:col-span-2">{errors.category}</p>}
      {field("event_date", "Event date", (p) => <input {...p} type="date" min={todayIST()} value={eventDate} onChange={(e) => setEventDate(e.target.value)} />)}
      {field("event_time", "Preferred event time", (p) => <input {...p} type="time" step={900} min={eventDate === todayIST() ? currentTimeIST() : undefined} />)}
      {field("budget_range", "Budget range", (p) => (
        <select {...p} defaultValue=""><option value="">Choose…</option>{budgetRanges.map((b) => <option key={b}>{b}</option>)}</select>
      ))}
      {field("location", "Event location", (p) => <input {...p} autoComplete="street-address" />, true)}
      {field("requirements", "Decoration requirements", (p) => <textarea {...p} rows={4} />, true)}
      {field("message", "Additional message (optional)", (p) => <textarea {...p} rows={2} />, true)}
      <div className="hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="sm:col-span-2" aria-live="polite">
        {status.error && <p className="mb-3 text-rose">{status.error}</p>}
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-gold" disabled={status.busy}>{status.busy ? "Sending…" : "Send enquiry"}</button>
          {status.wa && <a className="btn btn-line" href={status.wa} target="_blank" rel="noopener noreferrer">Continue on WhatsApp</a>}
        </div>
        <p className="mt-3 text-xs text-white/55">We use these details only to respond to your enquiry. An enquiry is not a confirmed booking.</p>
      </div>
    </form>
  );
}
