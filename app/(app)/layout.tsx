import Link from "next/link";
import { Suspense } from "react";
import { AppNav } from "@/components/app-nav";
import { signOut } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/server";

async function UserEmail() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email;
  if (typeof email !== "string") return null;
  return <span className="user-email muted">{email}</span>;
}

export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="shell-header">
        <Link href="/intake" className="shell-brand">
          Order Intake
        </Link>
        <AppNav />
        <div className="shell-account">
          <Suspense fallback={null}>
            <UserEmail />
          </Suspense>
          <form action={signOut}>
            <button type="submit" className="btn btn-quiet">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="shell-main">{children}</main>
    </>
  );
}
