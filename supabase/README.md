# Supabase Migrations

Esta pasta contém as migrations versionadas do banco de dados usando o formato do Supabase CLI.

## 📋 Estrutura

```
supabase/
└── migrations/
    ├── 20250101000001_create_tables.sql
    ├── 20250101000002_update_services_structure.sql
    ├── 20250101000003_add_costureira_field.sql
    ├── 20250101000004_create_costureiras_table.sql
    └── 20250101000005_enable_rls.sql
```

## 🔧 Uso

### Aplicar Migrations

```bash
# Via npm scripts
npm run db:push

# Ou via Supabase CLI diretamente
supabase db push
```

### Criar Nova Migration

```bash
# Via npm scripts
npm run db:migration:new nome_da_migration

# Ou via Supabase CLI diretamente
supabase migration new nome_da_migration
```

### Listar Migrations Aplicadas

```bash
npm run db:migration:list
```

## 📝 Formato de Nomeação

As migrations devem seguir o formato:
```
YYYYMMDDHHMMSS_descricao_da_migration.sql
```

Exemplo:
```
20250102143000_add_index_to_services.sql
```

## ⚠️ Importante

- Cada migration é executada em uma transação
- Migrations são aplicadas na ordem cronológica (por timestamp)
- Use `IF NOT EXISTS` e `IF EXISTS` para tornar migrations idempotentes
- Sempre teste migrations em ambiente de desenvolvimento primeiro

## 📖 Documentação

Para mais informações sobre backups e rollback, consulte:
[Guia de Backups e Rollback](../docs/BACKUPS_E_ROLLBACK.md)

