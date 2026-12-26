"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { addPhoto, login } from "./actions";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";

const client = () => createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export function LoginForm() {
  const [error, action, busy] = useActionState(login, "");
  return (
    <form action={action} className="glass space-y-4 rounded-3xl p-6">
      <label className="block text-sm">Email<input className="field mt-1" name="email" type="email" required autoComplete="username" /></label>
      <label className="block text-sm">Password<input className="field mt-1" name="password" type="password" required autoComplete="current-password" /></label>
      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
      <button className="btn btn-gold w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

/** Resizes to max 2000px and re-encodes (which also drops camera GPS data) before upload. */
async function optimise(file: File) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
  if (!blob) throw new Error("encode failed");
  return { blob, width: canvas.width, height: canvas.height };
}

export function Uploader({ categories }: { categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true); setMsg("Optimising and uploading…");
    try {
      const { blob, width, height } = await optimise(f.get("file") as File);
      const ext = blob.type === "image/webp" ? "webp" : "png";
      const path = `${crypto.randomUUID()}.${ext}`;
      const bucket = client().storage.from("site-images");
      const up = await bucket.upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
      if (up.error) throw up.error;
      const src = bucket.getPublicUrl(path).data.publicUrl;
      const ok = await addPhoto({ src, storage_path: path, width, height, alt: String(f.get("alt")), kind: String(f.get("kind")), category_id: String(f.get("category_id")) });
      if (!ok) { await bucket.remove([path]); throw new Error("save failed"); }
      form.reset(); setMsg(`Uploaded and live. Image address: ${src}`); router.refresh();
    } catch {
      setMsg("Upload failed. Use a JPG, PNG or WebP photo and try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="glass grid gap-3 rounded-2xl p-5 sm:grid-cols-2">
      <h3 className="text-lg sm:col-span-2">Upload a photograph</h3>
      <input className="field" type="file" name="file" accept="image/jpeg,image/png,image/webp" required aria-label="Photo" />
      <input className="field" name="alt" placeholder="Describe the photo (for SEO and screen readers)" required minLength={3} maxLength={200} aria-label="Description" />
      <select className="field" name="kind" aria-label="Type"><option value="real">Genuine SR Events work</option><option value="concept">Concept visual</option><option value="stock">Stock photo</option></select>
      <select className="field" name="category_id" aria-label="Category"><option value="">No category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <button className="btn btn-gold sm:col-span-2" disabled={busy}>{busy ? "Uploading…" : "Upload"}</button>
      {msg && <p role="status" className="break-all text-sm sm:col-span-2">{msg}</p>}
    </form>
  );
}

/** Refreshes the list the moment a new enquiry is stored (Supabase Realtime). */
export function LiveEnquiries() {
  const router = useRouter();
  const [fresh, setFresh] = useState(0);
  useEffect(() => {
    const supabase = client();
    let channel: ReturnType<typeof supabase.channel> | undefined;
    let closed = false;
    supabase.auth.getSession().then(async ({ data }) => {
      if (closed || !data.session) return;
      await supabase.realtime.setAuth(data.session.access_token);
      channel = supabase.channel("enquiries")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "event_inquiries" }, () => { setFresh((n) => n + 1); router.refresh(); })
        .subscribe();
    });
    return () => { closed = true; if (channel) supabase.removeChannel(channel); };
  }, [router]);
  return <p role="status" className="text-sm text-neon">{fresh ? `${fresh} new enquiry(ies) just arrived` : "New enquiries appear here automatically"}</p>;
}
