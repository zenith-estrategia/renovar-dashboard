-- Script para configurar RBAC (Role-Based Access Control)
-- Este script documenta como atribuir roles aos usuários no Supabase

-- IMPORTANTE: O Supabase Auth não permite atualizar user_metadata/app_metadata via SQL
-- Você precisa usar uma das opções abaixo:

-- ============================================
-- OPÇÃO 1: Via API do Projeto (RECOMENDADO)
-- ============================================
-- Use a rota de API: POST /api/admin/assign-role
-- 
-- Exemplo usando curl (você precisa estar autenticado como admin primeiro):
-- curl -X POST http://localhost:3000/api/admin/assign-role \
--   -H "Content-Type: application/json" \
--   -d '{"userId": "uuid-do-usuario", "role": "admin"}' \
--   -H "Cookie: seu-cookie-de-sessao"
--
-- Ou use o script TypeScript:
-- npx tsx scripts/setup-first-admin.ts <USER_ID>

-- ============================================
-- OPÇÃO 2: Via Script TypeScript
-- ============================================
-- Execute: npx tsx scripts/setup-first-admin.ts <USER_ID>
-- 
-- Para obter o USER_ID:
-- 1. Acesse o Dashboard do Supabase
-- 2. Vá em Authentication > Users
-- 3. Clique no usuário desejado
-- 4. Copie o UUID que aparece no topo da página

-- ============================================
-- OPÇÃO 3: Via Código Diretamente
-- ============================================
-- Crie um script temporário ou use o REPL do Node.js:
--
-- import { createAdminClient } from "./lib/supabase/admin";
-- const adminClient = createAdminClient();
-- await adminClient.auth.admin.updateUserById("user-id-aqui", {
--   app_metadata: { role: "admin" }
-- });

-- ============================================
-- TIPOS DE ROLES:
-- ============================================
-- - "admin": Acesso completo, pode criar usuários e gerenciar tudo
-- - "manager": Acesso a funções administrativas, pode criar usuários
-- - "user": Usuário comum, sem permissões administrativas (padrão)

-- ============================================
-- PRIMEIRO ADMIN:
-- ============================================
-- Para configurar o primeiro admin:
-- 1. Crie uma conta no sistema (via registro/login)
-- 2. Obtenha o UUID do usuário no Dashboard do Supabase
-- 3. Execute: npx tsx scripts/setup-first-admin.ts <UUID>
-- 4. Depois disso, use a rota /api/admin/assign-role para outros usuários

-- ============================================
-- NOTA DE SEGURANÇA:
-- ============================================
-- - app_metadata é mais seguro que user_metadata
-- - app_metadata só pode ser modificado por admins via Admin API
-- - user_metadata pode ser modificado pelo próprio usuário (se permitido)
-- - Sempre usamos app_metadata para roles no código

