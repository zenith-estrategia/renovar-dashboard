# 🔄 Guia de Backups e Rollback

Este documento descreve as estratégias e processos para fazer backups e realizar rollbacks no banco de dados do Supabase.

## 📋 Índice

- [Backups](#backups)
- [Rollback de Migrations](#rollback-de-migrations)
- [Procedimentos de Emergência](#procedimentos-de-emergência)
- [Boas Práticas](#boas-práticas)

---

## 💾 Backups

### Backups Automáticos no Supabase

O Supabase oferece backups automáticos para projetos:

#### Configuração de Backups Automáticos

1. **Acesse o Dashboard do Supabase**
   - Vá para [supabase.com](https://supabase.com)
   - Selecione seu projeto

2. **Configurar Backups**
   - Navegue até **Settings** > **Database**
   - Role até a seção **Database Backups**
   - Configure a frequência dos backups:
     - **Backups Diários**: Recomendado para produção
     - **Backups Semanais**: Adequado para ambientes de desenvolvimento
   - O Supabase mantém backups por 7 dias (plano Pro) ou conforme seu plano

3. **Backups Manuais**
   - No Dashboard: **Settings** > **Database** > **Database Backups**
   - Clique em **Create Backup**
   - Aguarde a conclusão e anote o timestamp do backup

### Backups com Supabase CLI

Para maior controle, você pode usar o Supabase CLI:

```bash
# Fazer dump completo do banco
supabase db dump -f backup_$(date +%Y%m%d_%H%M%S).sql

# Fazer dump de uma tabela específica
supabase db dump -t clients -f backup_clients.sql

# Fazer dump de schema apenas (sem dados)
supabase db dump --schema-only -f schema_backup.sql
```

### Backup de Dados Específicos

Para fazer backup de dados específicos antes de uma migration:

```sql
-- No SQL Editor do Supabase, exporte dados críticos
COPY public.clients TO STDOUT WITH CSV HEADER;
COPY public.services TO STDOUT WITH CSV HEADER;
COPY public.costureiras TO STDOUT WITH CSV HEADER;
```

---

## 🔙 Rollback de Migrations

### Usando Supabase CLI

O Supabase CLI facilita o gerenciamento de migrations:

#### Verificar Status das Migrations

```bash
# Ver migrations aplicadas
supabase migration list

# Ver diferenças entre local e remoto
supabase db diff
```

#### Fazer Rollback Manual

**⚠️ AVISO:** Rollbacks manuais requerem cuidado. Sempre teste em ambiente de desenvolvimento primeiro.

1. **Identifique a Migration a Reverter**
   ```bash
   supabase migration list
   ```

2. **Crie uma Migration de Rollback**
   ```bash
   supabase migration new revert_previous_migration
   ```

3. **Escreva o SQL Reverso**
   ```sql
   -- Exemplo: reverter adição de coluna
   ALTER TABLE public.services DROP COLUMN IF EXISTS nova_coluna;
   ```

4. **Aplique a Migration**
   ```bash
   supabase db push
   ```

### Rollback via Dashboard

Se você precisa fazer rollback usando um backup:

1. **Restaurar Backup**
   - Dashboard: **Settings** > **Database** > **Database Backups**
   - Selecione o backup anterior à migration problemática
   - Clique em **Restore**
   - ⚠️ **CUIDADO**: Isso restaurará o banco inteiro para o estado do backup

2. **Aplicar Migrations Novamente**
   - Após restaurar, reaplique apenas as migrations válidas
   - Use o Supabase CLI para controlar quais migrations aplicar

---

## 🚨 Procedimentos de Emergência

### Caso 1: Migration Quebrou o Sistema

1. **Imediatamente: Identificar o Problema**
   ```bash
   # Ver logs de migrations
   supabase migration list --debug
   ```

2. **Criar Migration de Correção**
   ```bash
   supabase migration new hotfix_migration_issue
   ```
   
3. **Aplicar Correção**
   ```sql
   -- SQL para corrigir o problema
   -- Exemplo: recriar índice quebrado
   CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_fix ON public.table(column);
   ```

4. **Se Não Funcionar: Restaurar Backup**
   - Use o backup mais recente antes do problema
   - Restaure via Dashboard ou CLI

### Caso 2: Dados Corrompidos

1. **Pare as Aplicações** que escrevem no banco

2. **Verifique o Escopo do Problema**
   ```sql
   -- Verificar integridade dos dados
   SELECT COUNT(*) FROM public.clients;
   SELECT COUNT(*) FROM public.services;
   -- Verificar constraints
   SELECT * FROM pg_constraint WHERE conrelid IN (
     'public.clients'::regclass,
     'public.services'::regclass
   );
   ```

3. **Restaurar Backup Específico**
   - Restaure apenas tabelas afetadas se possível
   - Ou restaure o banco completo do último backup válido

### Caso 3: Migration Parcialmente Aplicada

Se uma migration falhou no meio:

1. **Verificar Estado Atual**
   ```sql
   -- Ver tabela de controle de migrations
   SELECT * FROM supabase_migrations.schema_migrations;
   ```

2. **Limpar Migration Parcial**
   ```sql
   -- Remover entrada da migration incompleta
   DELETE FROM supabase_migrations.schema_migrations 
   WHERE version = 'timestamp_da_migration';
   ```

3. **Recriar e Reaplicar**
   ```bash
   supabase migration new migration_corrigida
   # Edite a migration com versão corrigida
   supabase db push
   ```

---

## ✅ Boas Práticas

### Antes de Aplicar uma Migration

- [ ] **Fazer backup manual** dos dados críticos
- [ ] **Testar a migration** em ambiente de desenvolvimento
- [ ] **Verificar dependências** com outras migrations
- [ ] **Documentar** a migration no código (comentários SQL)
- [ ] **Notificar** a equipe sobre a migration

### Estrutura de Migrations

- **Nomes Descritivos**: Use nomes claros que descrevam o que a migration faz
- **Idempotência**: Use `IF NOT EXISTS`, `IF EXISTS` para evitar erros
- **Uma Mudança por Migration**: Evite juntar múltiplas mudanças não relacionadas
- **Transações**: Supabase executa cada migration em transação automática

### Versionamento

```bash
# Formato de timestamp para migrations
YYYYMMDDHHMMSS_descricao_da_migration.sql

# Exemplo:
20250102143000_add_index_to_services.sql
```

### Testes de Migrations

Sempre teste migrations em desenvolvimento primeiro:

```bash
# 1. Aplicar em dev
supabase db push --db-url $SUPABASE_DEV_URL

# 2. Testar aplicação
npm run dev

# 3. Se tudo OK, aplicar em produção
supabase db push --db-url $SUPABASE_PROD_URL
```

### Documentação

Cada migration deve incluir:

```sql
-- Migration: 20250102143000_add_index_to_services
-- Descrição: Adiciona índice para melhorar performance de queries por deadline
-- Autor: Nome do Desenvolvedor
-- Data: 2025-01-02
-- Rollback: DROP INDEX IF EXISTS idx_services_deadline_performance;

CREATE INDEX IF NOT EXISTS idx_services_deadline_performance 
ON public.services(deadline);
```

---

## 🔗 Recursos Adicionais

- [Documentação Supabase: Backups](https://supabase.com/docs/guides/platform/backups)
- [Documentação Supabase: Migrations](https://supabase.com/docs/guides/cli/local-development#database-migrations)
- [Supabase CLI Reference](https://supabase.com/docs/reference/cli)

---

## 📞 Suporte

Em caso de problemas críticos:

1. Verifique a documentação acima
2. Consulte os logs do Supabase Dashboard
3. Entre em contato com o time de desenvolvimento
4. Se necessário, restaure o último backup estável

---

**Última Atualização**: 02/11/2025

