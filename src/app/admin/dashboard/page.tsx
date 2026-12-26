import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/supabase-server";
import { defaultSettings, type Settings } from "@/lib/content";
import { logout, removeRow, saveCategory, saveRental, saveService, saveSettings, setStatus, updatePhoto } from "../actions";
import { LiveEnquiries, Uploader } from "../client";
import { waLink } from "@/lib/whatsapp";

export const metadata = { title: "Admin dashboard", robots: { index: false, follow: false } };

const tabs = ["enquiries", "services", "categories", "gallery", "rentals", "settings"] as const;
const statuses = ["pending", "contacted", "accepted", "rejected"];

type Row = {
  id: string; name: string; sort: number; summary: string; description: string; options: string[]; is_published: boolean;
  availability: string; price: number | null; price_unit: string | null; image_url: string | null;
  src: string; alt: string; kind: string; category_id: string | null; width: number; height: number;
  full_name: string; category: string; status: string; reference: string; event_date: string; event_time: string | null; location: string;
  budget_range: string; requirements: string; message: string | null; phone: string; email: string | null;
};

function Input({ name, label, value = "", type = "text", required = false }: { name: string; label: string; value?: string | number | null; type?: string; required?: boolean }) {
  return <label className="block text-sm">{label}<input className="field mt-1" name={name} type={type} step={type === "number" ? "0.01" : undefined} defaultValue={value ?? ""} required={required} /></label>;
}
function Area({ name, label, value = "" }: { name: string; label: string; value?: string }) {
  return <label className="block text-sm sm:col-span-2">{label}<textarea className="field mt-1" name={name} rows={3} defaultValue={value} /></label>;
}
const Published = ({ on = true }: { on?: boolean }) => <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_published" defaultChecked={on} /> Visible on website</label>;

function Delete({ table, tab, id }: { table: string; tab: string; id: string }) {
  return (
    <form action={removeRow} className="mt-3 flex items-center gap-3 text-sm text-white/60">
      <input type="hidden" name="table" value={table} /><input type="hidden" name="tab" value={tab} /><input type="hidden" name="id" value={id} />
      <label className="flex items-center gap-1"><input type="checkbox" name="confirm" required /> confirm</label>
      <button className="text-rose underline">Delete</button>
    </form>
  );
}

function ServiceForm({ s }: { s?: Row }) {
  return (
    <form action={saveService} className="grid gap-3 sm:grid-cols-2">
      {s && <input type="hidden" name="id" value={s.id} />}
      <Input name="name" label="Name" value={s?.name} required />
      <Input name="sort" label="Order" type="number" value={s?.sort ?? 0} />
      <Area name="summary" label="Short summary" value={s?.summary} />
      <Area name="description" label="Description" value={s?.description} />
      <Area name="options" label="Decoration options (one per line)" value={s?.options.join("\n")} />
      <Published on={s?.is_published ?? true} />
      <button className="btn btn-gold">{s ? "Save" : "Add service"}</button>
    </form>
  );
}

function RentalForm({ r }: { r?: Row }) {
  return (
    <form action={saveRental} className="grid gap-3 sm:grid-cols-2">
      {r && <input type="hidden" name="id" value={r.id} />}
      <Input name="name" label="Item name" value={r?.name} required />
      <label className="block text-sm">Availability<select name="availability" className="field mt-1" defaultValue={r?.availability ?? "on_request"}><option value="on_request">On request</option><option value="available">Available</option><option value="unavailable">Unavailable</option></select></label>
      <Input name="price" label="Price in ₹ (blank = ask)" type="number" value={r?.price} />
      <Input name="price_unit" label="Per (day, piece…)" value={r?.price_unit} />
      <Input name="image_url" label="Image address (from a gallery upload)" value={r?.image_url} />
      <Area name="description" label="Description" value={r?.description} />
      <Published on={r?.is_published ?? true} />
      <button className="btn btn-gold">{r ? "Save" : "Add item"}</button>
    </form>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ tab?: string; status?: string; saved?: string; error?: string }> }) {
  const q = await searchParams;
  const { supabase, user } = await requireAdmin();
  const tab = tabs.find((t) => t === q.tab) ?? "enquiries";
  const filter = statuses.find((s) => s === q.status);
  const rows = async (query: PromiseLike<{ data: unknown; error: unknown }>) => {
    const { data, error } = await query;
    if (error) throw new Error("Could not load data");
    return (data ?? []) as Row[];
  };

  let body: React.ReactNode = null;

  if (tab === "enquiries") {
    let query = supabase.from("event_inquiries").select("*, booking_status_history(new_status,changed_at)").order("created_at", { ascending: false }).limit(100);
    if (filter) query = query.eq("status", filter);
    const list = await rows(query);
    body = (
      <>
        <LiveEnquiries />
        <div className="flex flex-wrap gap-2 text-sm">{["all", ...statuses].map((s) => <Link key={s} href={`?tab=enquiries&status=${s}`} className={`rounded-full border px-3 py-1 capitalize ${(filter ?? "all") === s ? "border-gold text-gold" : "border-white/20"}`}>{s}</Link>)}</div>
        {list.length === 0 && <p>No enquiries yet.</p>}
        {list.map((e) => (
          <article key={e.id} className="glass rounded-2xl p-5">
            <h3 className="text-lg">{e.full_name} · {e.category} <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-xs uppercase">{e.status}</span></h3>
            <p className="text-sm text-white/70">Ref {e.reference} · event {e.event_date} at {e.event_time?.slice(0, 5) ?? "time pending"} · {e.location} · {e.budget_range}</p>
            <p className="mt-2 whitespace-pre-wrap">{e.requirements}</p>
            {e.message && <p className="mt-1 whitespace-pre-wrap text-white/70">{e.message}</p>}
            <p className="mt-2 flex flex-wrap gap-4 text-sm text-neon">
              <a href={`tel:${e.phone}`}>Call {e.phone}</a>
              <a href={waLink(e.phone, `Hello ${e.full_name}, this is SR Events about your ${e.category} enquiry (${e.reference}) for ${e.event_date} at ${e.event_time?.slice(0, 5) ?? "your preferred time"}.`)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              {e.email && <a href={`mailto:${e.email}?subject=${encodeURIComponent(`SR Events enquiry ${e.reference}`)}`}>Email {e.email}</a>}
            </p>
            <form action={setStatus} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={e.id} />
              <select name="status" defaultValue={e.status} key={e.status} className="field !w-auto capitalize" aria-label="Status">{statuses.map((s) => <option key={s}>{s}</option>)}</select>
              <button className="btn btn-line">Update</button>
            </form>
            <details className="mt-2 text-xs text-white/55"><summary>History</summary>{(e as unknown as { booking_status_history: { new_status: string; changed_at: string }[] }).booking_status_history.map((h) => <p key={h.changed_at}>{h.new_status} · {new Date(h.changed_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>)}</details>
            <Delete table="event_inquiries" tab="enquiries" id={e.id} />
          </article>
        ))}
      </>
    );
  } else if (tab === "services") {
    const list = await rows(supabase.from("services").select("*").order("sort"));
    body = (<>
      <details className="glass rounded-2xl p-5"><summary>Add a service</summary><div className="mt-3"><ServiceForm /></div></details>
      {list.map((s) => <details key={s.id} className="glass rounded-2xl p-5"><summary>{s.name}{!s.is_published && " (hidden)"}</summary><div className="mt-3"><ServiceForm s={s} /><Delete table="services" tab="services" id={s.id} /></div></details>)}
    </>);
  } else if (tab === "categories") {
    const list = await rows(supabase.from("service_categories").select("*").order("sort"));
    body = (<>
      <form action={saveCategory} className="flex gap-2"><input className="field" name="name" placeholder="New category name" required aria-label="New category" /><button className="btn btn-gold">Add</button></form>
      {list.map((c) => <div key={c.id} className="glass rounded-2xl p-4"><form action={saveCategory} className="flex gap-2"><input type="hidden" name="id" value={c.id} /><input className="field" name="name" defaultValue={c.name} required aria-label="Category name" /><button className="btn btn-line">Rename</button></form><Delete table="service_categories" tab="categories" id={c.id} /></div>)}
    </>);
  } else if (tab === "gallery") {
    const [list, categories] = await Promise.all([rows(supabase.from("portfolio_images").select("*").order("sort").order("created_at", { ascending: false })), rows(supabase.from("service_categories").select("id,name").order("sort"))]);
    body = (<>
      <Uploader categories={categories} />
      <ul className="grid gap-4 sm:grid-cols-2">
        {list.map((p) => (
          <li key={p.id} className="glass rounded-2xl p-4">
            <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="400px" className="max-h-56 w-full rounded-xl object-contain" />
            <p className="my-2 break-all text-xs text-white/55">{p.src}</p>
            <form action={updatePhoto} className="space-y-2">
              <input type="hidden" name="id" value={p.id} />
              <Input name="alt" label="Description" value={p.alt} required />
              <select name="kind" className="field" defaultValue={p.kind} aria-label="Type"><option value="real">Genuine work</option><option value="concept">Concept visual</option><option value="stock">Stock photo</option></select>
              <select name="category_id" className="field" defaultValue={p.category_id ?? ""} aria-label="Category"><option value="">No category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <Input name="sort" label="Order" type="number" value={p.sort} />
              <Published on={p.is_published} />
              <button className="btn btn-line">Save</button>
            </form>
            <Delete table="portfolio_images" tab="gallery" id={p.id} />
          </li>
        ))}
      </ul>
    </>);
  } else if (tab === "rentals") {
    const list = await rows(supabase.from("rental_items").select("*").order("name"));
    body = (<>
      <details className="glass rounded-2xl p-5" open={list.length === 0}><summary>Add a rental item</summary><div className="mt-3"><RentalForm /></div></details>
      {list.map((r) => <details key={r.id} className="glass rounded-2xl p-5"><summary>{r.name} · {r.availability.replace("_", " ")}</summary><div className="mt-3"><RentalForm r={r} /><Delete table="rental_items" tab="rentals" id={r.id} /></div></details>)}
    </>);
  } else {
    const { data } = await supabase.from("site_settings").select("value").eq("key", "site").maybeSingle();
    const s: Settings = { ...defaultSettings, ...((data?.value as Partial<Settings>) ?? {}) };
    const labels: Record<keyof Settings, string> = { headline: "Homepage headline", description: "Homepage description", about: "About text", phonePrimary: "Primary phone", phoneSecondary: "Second phone", whatsapp: "WhatsApp number (with 91)", email: "Public email", instagram: "Instagram handle", address: "Address", heroImage: "Homepage background image address" };
    body = (
      <form action={saveSettings} className="glass grid gap-3 rounded-2xl p-5">
        {(Object.keys(labels) as (keyof Settings)[]).map((k) => ["description", "about", "address"].includes(k)
          ? <Area key={k} name={k} label={labels[k]} value={s[k]} />
          : <Input key={k} name={k} label={labels[k]} value={s[k]} required={k !== "email"} />)}
        <button className="btn btn-gold">Save website content</button>
      </form>
    );
  }

  return (
    <main className="wrap max-w-4xl py-8">
      <div className="flex items-center justify-between gap-3">
        <div><h1 className="gold-text text-3xl">Dashboard</h1><p className="text-xs text-white/55">{user.email}</p></div>
        <div className="flex gap-2"><Link href="/" className="btn btn-line">View site</Link><form action={logout}><button className="btn btn-line">Sign out</button></form></div>
      </div>
      <nav className="my-6 flex flex-wrap gap-2" aria-label="Dashboard sections">{tabs.map((t) => <Link key={t} href={`?tab=${t}`} className={`btn !min-h-10 capitalize ${t === tab ? "btn-gold" : "btn-line"}`}>{t}</Link>)}</nav>
      {q.saved && <p role="status" className="mb-4 text-neon">Saved.</p>}
      {q.error && <p role="alert" className="mb-4 text-rose">That change was not saved. Check the values and try again.</p>}
      <div className="space-y-4">{body}</div>
    </main>
  );
}
