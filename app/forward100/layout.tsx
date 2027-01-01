import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Sidebar from "./components/Sidebar";
import { createClient } from "../../lib/supabase/server";

export const metadata: Metadata = {
  title: "Forward100 | Huff Construction",
  description: "Huff Construction Strategic Growth Initiative",
  robots: {
    index: false,
    follow: false,
  },
};

async function signOut() {
  "use server";

  const supabase = await createClient();

  const { error } = await supabase.auth.signOut({
    scope: "local",
  });

  if (error) {
    throw new Error("Unable to sign out. Please try again.");
  }

  redirect("/forward100-login");
}

export default async function Forward100Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/forward100-login");
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("full_name, role, organizations!inner(slug)")
      .eq("user_id", user.id)
      .eq("organizations.slug", "huff-construction")
      .maybeSingle();

  if (profileError || !profile) {
    redirect("/forward100-login?error=access");
  }

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-[#20242b]">

      <Sidebar />

      <div className="min-h-screen lg:ml-[270px]">

        <header className="flex h-[76px] items-center justify-between border-b border-neutral-200 bg-white pl-20 pr-6 lg:px-9">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
              Forward100
            </p>

            <p className="mt-1 text-sm font-medium">
              Leadership Workspace
            </p>
          </div>

          <div className="flex items-center gap-4">

            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold">
                {profile.full_name || user.email}
              </p>

              <p className="mt-1 text-[10px] capitalize text-neutral-400">
                {profile.role}
              </p>
            </div>

            <form action={signOut}>
              <button
                type="submit"
                className="rounded-md border border-neutral-200 px-4 py-2 text-xs font-medium hover:border-[#792b40] hover:text-[#792b40]"
              >
                Log Out
              </button>
            </form>

          </div>

        </header>

        <main className="mx-auto max-w-[1800px] p-5 md:p-8 lg:p-10">
          {children}
        </main>

        <footer className="flex flex-wrap justify-between gap-3 border-t border-neutral-200 px-8 py-5 text-[11px] text-neutral-400">
          <span>HUFF CONSTRUCTION / FORWARD100</span>
          <span>Identify. Pursue. Grow.</span>
        </footer>

      </div>

    </div>
  );
}