/**
 * Sistema de logging para produção
 * 
 * - Remove logs sensíveis do console em produção
 * - Envia todos os erros para Sentry
 * - Mantém logs no console apenas em desenvolvimento
 */

const isDevelopment = process.env.NODE_ENV === "development";
const isClient = typeof window !== "undefined";

// Importação dinâmica do Sentry para evitar problemas de SSR
let Sentry: typeof import("@sentry/nextjs") | null = null;

if (isClient) {
  // Client-side: importação dinâmica
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Sentry = require("@sentry/nextjs");
  } catch {
    // Sentry não disponível (não deve acontecer em produção)
  }
} else {
  // Server-side: importação estática é segura
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Sentry = require("@sentry/nextjs");
  } catch {
    // Sentry não disponível
  }
}

interface LogContext {
  [key: string]: unknown;
}

/**
 * Logger para erros
 * - Em produção: apenas envia para Sentry, não loga no console
 * - Em desenvolvimento: loga no console e envia para Sentry
 */
export function logError(
  message: string,
  error?: Error | unknown,
  context?: LogContext
): void {
  const errorObj = error instanceof Error ? error : new Error(String(error));

  // Adicionar contexto ao erro
  if (context && Sentry) {
    Sentry.setContext("error_context", context);
  }

  // Enviar para Sentry (sempre, se disponível)
  if (Sentry) {
    Sentry.captureException(errorObj, {
      tags: {
        error_message: message,
      },
      extra: context,
    });
  }

  // Console apenas em desenvolvimento (client-side)
  // Server-side sempre loga no console para facilitar debugging
  if (isDevelopment || !isClient) {
    if (context) {
      console.error(`[ERROR] ${message}`, errorObj, context);
    } else {
      console.error(`[ERROR] ${message}`, errorObj);
    }
  }
}

/**
 * Logger para informações (apenas em desenvolvimento)
 * Não envia para Sentry, pois não são erros
 */
export function logInfo(message: string, ...args: unknown[]): void {
  if (isDevelopment) {
    console.log(`[INFO] ${message}`, ...args);
  }
  // Em produção: completamente removido
}

/**
 * Logger para avisos (apenas em desenvolvimento)
 * Não envia para Sentry, pois não são erros
 */
export function logWarning(message: string, ...args: unknown[]): void {
  if (isDevelopment) {
    console.warn(`[WARN] ${message}`, ...args);
  }
  // Em produção: completamente removido
}

