import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { hasSupabase, SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";
import { defaultPhotos, defaultServices, defaultSettings, type Photo, type Rental, type Service, type Settings } from "./content";

// Public, cookie-less client: Row Level Security limits it to published rows.
const db = () => createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });

export const getSettings = cache(async (): Promise<Settings> => {
  if (!hasSupabase) return defaultSettings;
  const { data, error } = await db().from("site_settings").select("value").eq("key", "site").maybeSingle();
  if (error) console.error("getSettings", error.message);
  return { ...defaultSettings, ...((data?.value as Partial<Settings>) ?? {}) };
});

export const getServices = cache(async (): Promise<Service[]> => {
  if (!hasSupabase) return defaultServices;
  const { data, error } = await db().from("services").select("slug,name,summary,description,options").order("sort");
  if (error) { console.error("getServices", error.message); return defaultServices; }
  return data;
});

export const getPhotos = cache(async (): Promise<Photo[]> => {
  if (!hasSupabase) return defaultPhotos;
  const { data, error } = await db().from("portfolio_images")
    .select("id,src,alt,kind,width,height,service_categories(slug)")
    .order("sort").order("created_at", { ascending: false });
  if (error) { console.error("getPhotos", error.message); return defaultPhotos; }
  return data.map(({ service_categories, ...p }) => ({
    ...p, category: (service_categories as unknown as { slug: string } | null)?.slug ?? null,
  })) as Photo[];
});

export const getCategories = cache(async (): Promise<{ slug: string; name: string }[]> => {
  const fallback = defaultServices.map(({ slug, name }) => ({ slug, name }));
  if (!hasSupabase) return fallback;
  const { data, error } = await db().from("service_categories").select("slug,name").order("sort");
  return error ? fallback : data;
});

export const getRentals = cache(async (): Promise<Rental[]> => {
  if (!hasSupabase) return [];
  const { data, error } = await db().from("rental_items")
    .select("id,name,description,price,price_unit,availability,image_url").order("name");
  if (error) console.error("getRentals", error.message);
  return (data as Rental[]) ?? [];
});
