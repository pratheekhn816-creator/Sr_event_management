import { LoginForm } from "./client";
import Logo from "@/components/Logo";
import { logout } from "./actions";
import { hasSupabase } from "@/lib/env";

export const metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { denied } = await searchParams;
  return (
    <main className="mx-auto max-w-sm px-5 py-16">
      <div className="flex justify-center"><Logo size={90} /></div>
      <h1 className="mb-6 text-center text-3xl">Admin sign in</h1>
      {!hasSupabase && <p className="mb-4 text-center text-rose">Connect Supabase to enable the admin area (see README).</p>}
      {denied && <form action={logout} className="mb-4 text-center"><p className="text-rose">This account is not an administrator.</p><button className="underline">Sign out</button></form>}
      <LoginForm />
    </main>
  );
}
