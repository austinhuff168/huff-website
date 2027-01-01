import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  function loginRedirect(accessDenied = false) {
    const url = new URL(
      "/forward100-login",
      request.url
    );

    if (accessDenied) {
      url.searchParams.set("error", "access");
    }

    const redirectResponse = NextResponse.redirect(url);

    response.cookies.getAll().forEach((cookie) =>
      redirectResponse.cookies.set(cookie)
    );

    redirectResponse.headers.set(
      "Cache-Control",
      "private, no-store"
    );

    return redirectResponse;
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return loginRedirect();
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role, organizations!inner(slug)")
      .eq("user_id", user.id)
      .eq("organizations.slug", "huff-construction")
      .maybeSingle();

  if (profileError || !profile) {
    return loginRedirect(true);
  }

  response.headers.set(
    "Cache-Control",
    "private, no-store"
  );

  return response;
}

export const config = {
  matcher: ["/forward100/:path*"],
};