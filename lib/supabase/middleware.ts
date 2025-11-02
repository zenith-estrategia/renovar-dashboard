import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { apiRateLimit, getRateLimitIdentifier, checkRateLimit } from "@/lib/rate-limit";

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Excluir rotas públicas do middleware de autenticação
  const publicPaths = [
    "/login",
    "/robots.txt",
    "/sitemap.xml",
    "/api/openapi.json",
  ];

  // Verificar se é uma rota pública
  const isPublicPath = publicPaths.some((path) => pathname === path || pathname.startsWith(path));

  let supabaseResponse = NextResponse.next({
    request,
  });

  // Verificar variáveis de ambiente necessárias
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error("Supabase environment variables are not set");
    // Em desenvolvimento, permitir continuar; em produção, pode querer retornar erro
    if (!isPublicPath && !pathname.startsWith("/api")) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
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

  // Aplicar rate limiting para todas as rotas de API (exceto rotas públicas)
  // Usar userId se disponível para limites mais inteligentes
  if (pathname.startsWith("/api") && !pathname.startsWith("/api/openapi.json")) {
    try {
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
    } catch (error) {
      // Se houver erro no rate limiting, logar mas permitir continuar
      console.error("Rate limit check error:", error);
      // Em produção, pode querer bloquear ou permitir com base na política
    }
  }

  // Se é rota pública, não requerer autenticação
  if (isPublicPath) {
    // Se está autenticado e tenta acessar login, redirecionar para home
    if (user && pathname.startsWith("/login")) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  // Redirect to login if not authenticated and not already on login page
  if (!user && !pathname.startsWith("/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Redirect to home if authenticated and trying to access login
  if (user && pathname.startsWith("/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
