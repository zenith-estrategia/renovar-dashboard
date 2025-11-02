import { createAdminClient } from "@/lib/supabase/admin";
import { UserRole } from "./permissions";
import { logError } from "@/lib/logger";

/**
 * Atribui uma role a um usuário usando a API Admin do Supabase
 * 
 * @param userId - ID do usuário no Supabase Auth
 * @param role - Role a ser atribuída ("admin", "manager", ou "user")
 * @param useAppMetadata - Se true, usa app_metadata (mais seguro, padrão). Se false, usa user_metadata
 * @returns Resultado da operação
 */
export async function assignRoleToUser(
  userId: string,
  role: UserRole,
  useAppMetadata: boolean = true
) {
  try {
    const adminClient = createAdminClient();

    if (useAppMetadata) {
      // Usar app_metadata é mais seguro pois só pode ser modificado por admins
      const { data, error } = await adminClient.auth.admin.updateUserById(
        userId,
        {
          app_metadata: { role },
        }
      );

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, user: data.user };
    } else {
      // user_metadata pode ser modificado pelo próprio usuário (menos seguro)
      const { data, error } = await adminClient.auth.admin.updateUserById(
        userId,
        {
          user_metadata: { role },
        }
      );

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, user: data.user };
    }
  } catch (error) {
    logError("Error assigning role", error, {
      function: "assignRoleToUser",
      userId,
      role,
      useAppMetadata,
    });
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro desconhecido",
    };
  }
}

