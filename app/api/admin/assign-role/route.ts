import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/permissions";
import { z } from "zod";
import { logError } from "@/lib/logger";
import { adminRateLimit, getRateLimitIdentifier, checkRateLimit } from "@/lib/rate-limit";

// Schema para validação da requisição
const assignRoleSchema = z.object({
  userId: z.string().uuid("ID de usuário inválido"),
  role: z.enum(["admin", "manager", "user"], {
    errorMap: () => ({ message: "Role deve ser 'admin', 'manager' ou 'user'" }),
  }),
});

export async function POST(request: Request) {
  try {
    // Verificar se o usuário está autenticado E tem permissão de admin primeiro
    // para usar userId no rate limiting
    const adminUser = await requireAdmin();
    
    // Rate limiting - proteger contra abuse (usar userId se disponível)
    const identifier = getRateLimitIdentifier(request, adminUser?.id);
    const rateLimitResult = await checkRateLimit(adminRateLimit, identifier);
    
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
            "X-RateLimit-Limit": String(rateLimitResult?.limit || 30),
            "X-RateLimit-Remaining": String(rateLimitResult?.remaining || 0),
            "X-RateLimit-Reset": String(rateLimitResult?.reset || Date.now() + 60000),
          },
        }
      );
    }

    if (!adminUser) {
      return NextResponse.json(
        { error: "Acesso negado. Apenas administradores podem atribuir roles." },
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

    // Validar entrada
    const validation = assignRoleSchema.safeParse(body);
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

    const { userId, role } = validation.data;

    // Atribuir role usando Admin Client
    const adminClient = createAdminClient();
    const { data, error } = await adminClient.auth.admin.updateUserById(
      userId,
      {
        app_metadata: { role },
      }
    );

    if (error) {
      logError("Error assigning role", error, {
        route: "/api/admin/assign-role",
        userId,
        role,
      });
      return NextResponse.json(
        { error: error.message || "Erro ao atribuir role" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        user: {
          id: data.user.id,
          email: data.user.email,
          role: data.user.app_metadata?.role,
        },
      },
      { headers }
    );
  } catch (error) {
    logError("Error in assign-role API", error, {
      route: "/api/admin/assign-role",
    });
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

