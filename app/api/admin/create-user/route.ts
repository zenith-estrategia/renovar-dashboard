import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { userSchema } from "@/lib/schemas";
import { requireAdmin } from "@/lib/auth/permissions";
import { logError } from "@/lib/logger";
import { createUserRateLimit, getRateLimitIdentifier, checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    // Verificar se o usuário está autenticado E tem permissão de admin primeiro
    // para usar userId no rate limiting
    const adminUser = await requireAdmin();
    
    // Rate limiting - proteger contra abuse (usar userId se disponível)
    const identifier = getRateLimitIdentifier(request, adminUser?.id);
    const rateLimitResult = await checkRateLimit(createUserRateLimit, identifier);
    
    if (!rateLimitResult?.success) {
      return NextResponse.json(
        {
          error: "Muitas requisições. Tente novamente mais tarde.",
          retryAfter: Math.ceil((rateLimitResult?.reset || Date.now() + 60000 - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil((rateLimitResult?.reset || Date.now() + 60000 - Date.now()) / 1000)),
            "X-RateLimit-Limit": String(rateLimitResult?.limit || 5),
            "X-RateLimit-Remaining": String(rateLimitResult?.remaining || 0),
            "X-RateLimit-Reset": String(rateLimitResult?.reset || Date.now() + 60000),
          },
        }
      );
    }

    if (!adminUser) {
      return NextResponse.json(
        { error: "Acesso negado. Apenas administradores podem criar usuários." },
        { status: 403 }
      );
    }

    // Adicionar headers de rate limit na resposta bem-sucedida
    const headers = {
      "X-RateLimit-Limit": String(rateLimitResult.limit),
      "X-RateLimit-Remaining": String(rateLimitResult.remaining),
      "X-RateLimit-Reset": String(rateLimitResult.reset),
    };

    const body = await request.json();

    // Validate input with Zod
    const validation = userSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Dados inválidos",
          details: validation.error.errors.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    // Check if user already exists
    const adminClient = createAdminClient();
    const { data: existingUsers, error: listError } = await adminClient.auth.admin.listUsers();
    
    if (listError) {
      logError("Error listing users", listError, {
        route: "/api/admin/create-user",
      });
      // Continue anyway, Supabase will catch duplicate on create
    } else {
      const emailExists = existingUsers?.users.some(
        (user) => user.email?.toLowerCase() === email.toLowerCase()
      );
      
      if (emailExists) {
        return NextResponse.json(
          { error: "Este email já está cadastrado no sistema" },
          { status: 409 }
        );
      }
    }

    // Create user using admin client
    const { data, error } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
    });

    if (error) {
      logError("Error creating user", error, {
        route: "/api/admin/create-user",
        email,
      });
      
      // Check if error is related to duplicate email
      const errorMessage = error.message.toLowerCase();
      if (
        errorMessage.includes("already registered") ||
        errorMessage.includes("already exists") ||
        errorMessage.includes("duplicate") ||
        errorMessage.includes("user already")
      ) {
        return NextResponse.json(
          { error: "Este email já está cadastrado no sistema" },
          { status: 409 }
        );
      }
      
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        user: { id: data.user.id, email: data.user.email },
      },
      { headers }
    );
  } catch (error) {
    logError("Error in create-user API", error, {
      route: "/api/admin/create-user",
    });
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
