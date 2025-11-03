import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Configuração do Redis para rate limiting
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || "",
  token: process.env.UPSTASH_REDIS_REST_TOKEN || "",
});

const isProduction = process.env.NODE_ENV === "production";

/**
 * Rate limiter padrão para rotas de API
 * Limita: 100 requisições por 10 segundos por IP
 */
export const apiRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, "10 s"),
  analytics: true,
  prefix: "@upstash/ratelimit/api",
});

/**
 * Rate limiter para rotas de criação de usuário (mais restritivo)
 * Limita: 5 requisições por 1 minuto por IP
 */
export const createUserRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  analytics: true,
  prefix: "@upstash/ratelimit/create-user",
});

/**
 * Rate limiter genérico para outras rotas administrativas
 * Limita: 30 requisições por 1 minuto por IP
 */
export const adminRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, "1 m"),
  analytics: true,
  prefix: "@upstash/ratelimit/admin",
});

/**
 * Obtém o identificador do cliente para rate limiting
 * Tenta usar o IP primeiro, depois o userId se disponível
 */
export function getRateLimitIdentifier(
  request: Request,
  userId?: string
): string {
  // Se temos userId, usamos ele como identificador mais confiável
  if (userId) {
    return `user:${userId}`;
  }

  // Caso contrário, usamos o IP
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ip = forwarded?.split(",")[0] || realIp || "unknown";

  return `ip:${ip}`;
}

/**
 * Verifica rate limit e retorna resposta apropriada
 */
export async function checkRateLimit(
  ratelimit: Ratelimit,
  identifier: string
): Promise<{ success: boolean; limit: number; remaining: number; reset: number } | null> {
  try {
    // Se credenciais não estiverem configuradas em produção, falhar fechado
    if (
      isProduction && (
        !process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN
      )
    ) {
      return { success: false, limit: 0, remaining: 0, reset: Date.now() + 60000 };
    }
    const result = await ratelimit.limit(identifier);
    return result;
  } catch (error) {
    // Em produção, falhar fechado para proteger rotas sensíveis
    console.error("Rate limit error:", error);
    if (isProduction) {
      return { success: false, limit: 0, remaining: 0, reset: Date.now() + 60000 };
    }
    // Em desenvolvimento, permitir seguir para não bloquear fluxo
    return { success: true, limit: 100, remaining: 99, reset: Date.now() + 10000 };
  }
}

