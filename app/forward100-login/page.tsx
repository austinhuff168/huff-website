import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export const metadata: Metadata = {
  title: "Forward100 | Executive Login",
  robots: {
    index: false,
    follow: false,
  },
};

async function signIn(formData: FormData) {
  "use server";

  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect("/forward100-login?error=login");
  }

  redirect("/forward100");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string | string[];
  }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#191919] p-6 text-white">

      <div className="w-full max-w-[420px]">

        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
          Huff Construction
        </p>

        <h1 className="mt-5 text-5xl font-bold tracking-tight">
          FORWARD
          <span className="text-[#c47b90]">100</span>
        </h1>

        <p className="mt-3 text-sm text-neutral-400">
          Strategic Growth Initiative
        </p>

        <form
          action={signIn}
          className="mt-10 space-y-6 border-t border-white/10 pt-8"
        >

          <div>
            <label
              htmlFor="email"
              className="text-xs font-medium text-neutral-400"
            >
              Company Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              className="mt-3 w-full rounded-md border border-white/10 bg-white/5 px-4 py-4 text-sm outline-none focus:border-[#c47b90]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="text-xs font-medium text-neutral-400"
            >
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-3 w-full rounded-md border border-white/10 bg-white/5 px-4 py-4 text-sm outline-none focus:border-[#c47b90]"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400">
              {error === "access"
                ? "Your account is not authorized to access Forward100."
                : "Unable to sign in. Check your email and password."}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-md bg-[#792b40] px-5 py-4 text-sm font-semibold transition-colors hover:bg-[#924057]"
          >
            Sign In →
          </button>

        </form>

        <p className="mt-8 text-center text-xs text-neutral-500">
          Authorized Huff personnel only.
        </p>

      </div>

    </main>
  );
}