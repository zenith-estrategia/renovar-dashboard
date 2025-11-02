import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Roles disponíveis no sistema
 */
export type UserRole = "admin" | "manager" | "user";

/**
 * Verifica se um usuário tem uma role específica
 * A role é armazenada em user_metadata.role ou app_metadata.role
 */
export function hasRole(user: User | null, role: UserRole): boolean {
  if (!user) return false;

  // Verifica em user_metadata primeiro (pode ser modificado pelo próprio usuário se permitido)
  const userRole = user.user_metadata?.role as UserRole | undefined;
  
  // Verifica em app_metadata (somente modificável por admin - mais seguro)
  const appRole = user.app_metadata?.role as UserRole | undefined;

  // Prioriza app_metadata por ser mais seguro
  const effectiveRole = appRole || userRole;

  return effectiveRole === role;
}

/**
 * Verifica se um usuário tem permissão de admin (admin ou manager)
 */
export function isAdmin(user: User | null): boolean {
  if (!user) return false;
  return hasRole(user, "admin") || hasRole(user, "manager");
}

/**
 * Helper para verificar permissões de admin em uma requisição
 * Retorna o usuário autenticado e verificado como admin, ou null se não for admin
 */
export async function requireAdmin(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;
  if (!isAdmin(user)) return null;

  return user;
}

