"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, serverClient } from "@/lib/supabase-server";
import { hasSupabase, SUPABASE_URL } from "@/lib/env";
import { defaultSettings } from "@/lib/content";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const id = (f: FormData) => z.uuid().parse(f.get("id"));
const slugify = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Images must be bundled files or come from this project's storage bucket.
const okImage = (v: string) => v.startsWith("/images/") || v.startsWith(`${SUPABASE_URL}/storage/v1/object/public/site-images/`);

function done(tab: string, error: { message: string } | null): never {
  if (error) console.error("admin", tab, error.message);
  else revalidatePath("/", "layout"); // public pages update immediately
  redirect(`/admin/dashboard?tab=${tab}&${error ? "error=1" : "saved=1"}`);
}

export async function login(_: string, f: FormData): Promise<string> {
  if (!hasSupabase) return "Supabase is not configured yet. See the README.";
  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithPassword({ email: text(f, "email"), password: String(f.get("password") ?? "") });
  if (error) return "Sign in failed. Check your email and password.";
  redirect("/admin/dashboard");
}

export async function logout() {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  redirect("/admin");
}

export async function setStatus(f: FormData) {
  const { supabase } = await requireAdmin();
  const status = z.enum(["pending", "contacted", "accepted", "rejected"]).parse(f.get("status"));
  const { error } = await supabase.from("event_inquiries").update({ status }).eq("id", id(f));
  done("enquiries", error);
}

export async function saveService(f: FormData) {
  const { supabase } = await requireAdmin();
  const name = text(f, "name");
  const row = {
    name, summary: text(f, "summary"), description: text(f, "description"),
    options: text(f, "options").split("\n").map((o) => o.trim()).filter(Boolean),
    sort: Number(text(f, "sort")) || 0, is_published: f.get("is_published") === "on",
  };
  if (f.get("id")) done("services", (await supabase.from("services").update(row).eq("id", id(f))).error);
  const slug = slugify(name);
  const cat = await supabase.from("service_categories").upsert({ slug, name }, { onConflict: "slug" }).select("id").single();
  if (cat.error) done("services", cat.error);
  done("services", (await supabase.from("services").insert({ ...row, slug, category_id: cat.data.id })).error);
}

export async function saveCategory(f: FormData) {
  const { supabase } = await requireAdmin();
  const name = text(f, "name");
  const q = f.get("id")
    ? supabase.from("service_categories").update({ name }).eq("id", id(f))
    : supabase.from("service_categories").insert({ name, slug: slugify(name), sort: 100 });
  done("categories", (await q).error);
}

export async function saveRental(f: FormData) {
  const { supabase } = await requireAdmin();
  const price = text(f, "price");
  const image = text(f, "image_url");
  if (image && !okImage(image)) done("rentals", { message: "bad image url" });
  const row = {
    name: text(f, "name"), description: text(f, "description"),
    price: price === "" ? null : Number(price), price_unit: text(f, "price_unit") || null,
    availability: text(f, "availability"), image_url: image || null, is_published: f.get("is_published") === "on",
  };
  const q = f.get("id") ? supabase.from("rental_items").update(row).eq("id", id(f)) : supabase.from("rental_items").insert(row);
  done("rentals", (await q).error);
}

export async function addPhoto(p: { src: string; storage_path: string; alt: string; kind: string; category_id: string; width: number; height: number }) {
  const { supabase } = await requireAdmin();
  if (!okImage(p.src)) return false;
  const { error } = await supabase.from("portfolio_images").insert({
    src: p.src, storage_path: p.storage_path, alt: p.alt.trim(), kind: p.kind,
    category_id: p.category_id || null, width: Math.round(p.width), height: Math.round(p.height),
  });
  if (error) console.error("addPhoto", error.message);
  else revalidatePath("/", "layout");
  return !error;
}

export async function updatePhoto(f: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("portfolio_images").update({
    alt: text(f, "alt"), kind: text(f, "kind"), category_id: text(f, "category_id") || null,
    sort: Number(text(f, "sort")) || 0, is_published: f.get("is_published") === "on",
  }).eq("id", id(f));
  done("gallery", error);
}

export async function removeRow(f: FormData) {
  const { supabase } = await requireAdmin();
  const table = z.enum(["services", "rental_items", "portfolio_images", "service_categories", "event_inquiries"]).parse(f.get("table"));
  const tab = z.enum(["services", "rentals", "gallery", "categories", "enquiries"]).parse(f.get("tab"));
  if (f.get("confirm") !== "on") done(tab, { message: "not confirmed" });
  const { data, error } = await supabase.from(table).delete().eq("id", id(f)).select();
  const path = table === "portfolio_images" ? (data?.[0] as { storage_path?: string } | undefined)?.storage_path : undefined;
  if (path) await supabase.storage.from("site-images").remove([path]);
  done(tab, error);
}

export async function saveSettings(f: FormData) {
  const { supabase } = await requireAdmin();
  const value = Object.fromEntries(Object.keys(defaultSettings).map((k) => [k, text(f, k)]));
  if (!okImage(value.heroImage)) value.heroImage = defaultSettings.heroImage;
  value.instagram = value.instagram.replace(/^@/, "").replace(/[^\w.]/g, "");
  value.whatsapp = value.whatsapp.replace(/\D/g, "");
  done("settings", (await supabase.from("site_settings").upsert({ key: "site", value })).error);
}
