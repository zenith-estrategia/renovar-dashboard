/**
 * Script para configurar o primeiro usuário como admin
 *
 * INSTRUÇÕES:
 * 1. Execute este script após criar sua conta no sistema
 * 2. Você precisa do ID do usuário (disponível no Dashboard do Supabase em Authentication > Users)
 * 3. Execute: npx tsx scripts/setup-first-admin.ts <USER_ID>
 *
 * OU use a API diretamente (depois do primeiro admin):
 * curl -X POST http://localhost:3000/api/admin/assign-role \
 *   -H "Content-Type: application/json" \
 *   -d '{"userId": "SEU_USER_ID_AQUI", "role": "admin"}' \
 *   -H "Cookie: SEU_COOKIE_DE_SESSAO"
 */

// Carregar variáveis de ambiente do arquivo .env PRIMEIRO
import { readFileSync, existsSync } from "fs";
import { join } from "path";

function loadEnvFile() {
  const envLocalPath = join(process.cwd(), ".env.local");
  const envDefaultPath = join(process.cwd(), ".env");

  let envPathToUse: string | null = null;

  // Priorizar .env.local, depois .env
  if (existsSync(envLocalPath)) {
    envPathToUse = envLocalPath;
  } else if (existsSync(envDefaultPath)) {
    envPathToUse = envDefaultPath;
  }

  if (envPathToUse) {
    try {
      const envContent = readFileSync(envPathToUse, "utf-8");
      envContent.split("\n").forEach((line) => {
        const trimmedLine = line.trim();
        if (trimmedLine && !trimmedLine.startsWith("#")) {
          const equalIndex = trimmedLine.indexOf("=");
          if (equalIndex > 0) {
            const key = trimmedLine.substring(0, equalIndex).trim();
            let value = trimmedLine.substring(equalIndex + 1).trim();
            // Remove aspas se existirem
            if (
              (value.startsWith('"') && value.endsWith('"')) ||
              (value.startsWith("'") && value.endsWith("'"))
            ) {
              value = value.slice(1, -1);
            }
            process.env[key] = value;
          }
        }
      });
      console.log(`✓ Variáveis de ambiente carregadas de ${envPathToUse}`);
    } catch (error) {
      console.error("❌ Erro ao carregar arquivo .env:", error);
    }
  } else {
    console.warn(
      "⚠️  Arquivo .env ou .env.local não encontrado. Certifique-se de que as variáveis de ambiente estão configuradas."
    );
  }
}

// Carregar variáveis de ambiente ANTES de importar outros módulos
loadEnvFile();

// Usar dynamic import para garantir que as variáveis estejam carregadas
// Isso será importado após loadEnvFile() executar

async function setupFirstAdmin(userId: string) {
  // Importar dinamicamente após carregar variáveis de ambiente
  const { createAdminClient } = await import("../lib/supabase/admin");

  // Validar variáveis de ambiente necessárias
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.error(
      "❌ Erro: NEXT_PUBLIC_SUPABASE_URL não encontrado nas variáveis de ambiente"
    );
    console.log(
      "   Certifique-se de que o arquivo .env.local ou .env existe e contém esta variável"
    );
    process.exit(1);
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error(
      "❌ Erro: SUPABASE_SERVICE_ROLE_KEY não encontrado nas variáveis de ambiente"
    );
    console.log(
      "   Certifique-se de que o arquivo .env.local ou .env existe e contém esta variável"
    );
    console.log(
      "   Esta chave está disponível no Dashboard do Supabase em Settings > API"
    );
    process.exit(1);
  }

  const adminClient = createAdminClient();

  try {
    const { data, error } = await adminClient.auth.admin.updateUserById(
      userId,
      {
        app_metadata: { role: "admin" },
      }
    );

    if (error) {
      console.error("❌ Erro ao atribuir role:", error.message);
      process.exit(1);
    }

    console.log("✅ Role de admin atribuída com sucesso!");
    console.log(`   Usuário: ${data.user.email}`);
    console.log(`   ID: ${data.user.id}`);
    console.log(`   Role: ${data.user.app_metadata?.role || "admin"}`);
    console.log("\n💡 Agora você pode fazer login e acessar /admin");
  } catch (error) {
    console.error("❌ Erro:", error);
    process.exit(1);
  }
}

// Executar se chamado diretamente
const userId = process.argv[2];

if (!userId) {
  console.error("❌ Erro: ID do usuário é obrigatório");
  console.log("\nUso: npx tsx scripts/setup-first-admin.ts <USER_ID>");
  console.log("\nPara obter o USER_ID:");
  console.log("1. Acesse o Dashboard do Supabase");
  console.log("2. Vá em Authentication > Users");
  console.log("3. Clique no usuário desejado");
  console.log(
    "4. Copie o UUID do usuário (formato: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)"
  );
  process.exit(1);
}

// Executar a função apenas se o userId foi fornecido
setupFirstAdmin(userId).catch((error) => {
  console.error("❌ Erro ao executar script:", error);
  process.exit(1);
});
