import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { apiRateLimit, getRateLimitIdentifier, checkRateLimit } from "@/lib/rate-limit";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Aplicar rate limiting para todas as rotas de API
  // Usar userId se disponível para limites mais inteligentes
  if (request.nextUrl.pathname.startsWith("/api")) {
    const identifier = getRateLimitIdentifier(request, user?.id);
    const rateLimitResult = await checkRateLimit(apiRateLimit, identifier);
    
    if (!rateLimitResult?.success) {
      return NextResponse.json(
        {
          error: "Muitas requisições. Tente novamente mais tarde.",
          retryAfter: Math.ceil((rateLimitResult?.reset || Date.now() + 10000 - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil((rateLimitResult?.reset || Date.now() + 10000 - Date.now()) / 1000)),
            "X-RateLimit-Limit": String(rateLimitResult?.limit || 100),
            "X-RateLimit-Remaining": String(rateLimitResult?.remaining || 0),
            "X-RateLimit-Reset": String(rateLimitResult?.reset || Date.now() + 10000),
          },
        }
      );
    }
  }

  // Redirect to login if not authenticated and not already on login page
  if (!user && !request.nextUrl.pathname.startsWith("/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Redirect to home if authenticated and trying to access login
  if (user && request.nextUrl.pathname.startsWith("/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
