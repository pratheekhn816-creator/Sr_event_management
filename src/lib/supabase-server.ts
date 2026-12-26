import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasSupabase, SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

export async function serverClient() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); }
        catch { /* read-only during server rendering; proxy.ts refreshes the session */ }
      },
    },
  });
}

/** Every admin page and action calls this. RLS enforces the same rule in the database. */
export async function requireAdmin() {
  if (!hasSupabase) redirect("/admin");
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin");
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (data?.role !== "admin") redirect("/admin?denied=1");
  return { supabase, user };
}
