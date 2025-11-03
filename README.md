# Renovar Dashboard

Dashboard de gestão para gerenciamento de clientes, serviços e costureiras da Renovar.

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Requisitos de Sistema](#requisitos-de-sistema)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Scripts Disponíveis](#scripts-disponíveis)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Guia de Deployment](#guia-de-deployment)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)

## 🎯 Sobre o Projeto

O **Renovar Dashboard** é uma aplicação web moderna para gerenciar operações de uma empresa de costura e reformas. O sistema permite:

- 👥 **Gestão de Clientes**: Cadastro, edição e listagem de clientes
- 🧵 **Gestão de Serviços**: Criação e acompanhamento de serviços com prazos
- 👨‍🎨 **Gestão de Costureiras**: Organização e atribuição de costureiras aos serviços
- 📅 **Calendário**: Visualização de prazos e agendamentos
- 📊 **Relatórios**: Análises e métricas do negócio
- 🔐 **Sistema de Permissões**: Controle de acesso baseado em roles (RBAC)

### Stack Tecnológico

- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19
- **Linguagem**: TypeScript
- **Backend/Database**: Supabase (PostgreSQL)
- **Autenticação**: Supabase Auth
- **Componentes**: Radix UI
- **Estilização**: Tailwind CSS
- **Monitoramento**: Sentry
- **Analytics**: Vercel Analytics
- **Validação**: Zod + React Hook Form

## 💻 Requisitos de Sistema

### Requisitos Mínimos

- **Node.js**: 18.17 ou superior
- **Gerenciador de Pacotes**: npm, yarn, pnpm ou bun
- **Banco de Dados**: Supabase (PostgreSQL)

### Recomendado

- **Node.js**: 20.x ou superior
- **npm**: 9.x ou superior
- **Browser**: Chrome/Edge (últimas 2 versões), Firefox (últimas 2 versões), Safari (últimas 2 versões)

## 🚀 Instalação

### 1. Clonar o Repositório

```bash
git clone <url-do-repositório>
cd renovar-dashboard
```

### 2. Instalar Dependências

```bash
npm install
# ou
yarn install
# ou
pnpm install
# ou
bun install
```

### 3. Configurar Variáveis de Ambiente

Copie o arquivo `env.example` (ou `.env.example` se existir) para `.env.local` (ou `.env`):

```bash
cp env.example .env.local
```

Edite o arquivo `.env.local` e configure as variáveis necessárias (veja seção [Configuração](#configuração)).

## ⚙️ Configuração

### Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto com as seguintes variáveis:

```env
# App
NODE_ENV=development
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Supabase
NEXT_PUBLIC_SUPABASE_URL=sua-url-do-supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-do-supabase
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role-do-supabase

# Sentry (Opcional - para monitoramento de erros)
NEXT_PUBLIC_SENTRY_DSN=sua-dsn-publica
SENTRY_DSN=sua-dsn-servidor
SENTRY_AUTH_TOKEN=seu-token-do-sentry
SENTRY_ORG=nunes-fd
SENTRY_PROJECT=renovar-dashboard

# Vercel Analytics (Opcional)
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=seu-id-de-analytics

# Upstash Redis (Para Rate Limiting)
UPSTASH_REDIS_REST_URL=sua-url-do-redis-upstash
UPSTASH_REDIS_REST_TOKEN=seu-token-do-redis-upstash
```

### Configuração do Supabase

1. **Criar Projeto no Supabase**:

   - Acesse [supabase.com](https://supabase.com)
   - Crie um novo projeto
   - Anote a URL e as chaves de API

2. **Executar Migrations do Banco de Dados**:

   **Opção A: Usando Supabase CLI (Recomendado)**
   
   ```bash
   # Instalar Supabase CLI (se ainda não tiver)
   npm install -g supabase
   
   # Fazer login no Supabase
   supabase login
   
   # Vincular ao projeto remoto
   supabase link --project-ref seu-project-ref
   
   # Aplicar migrations
   npm run db:push
   ```
   
   **Opção B: Via SQL Editor (Método Manual)**
   
   Se preferir não usar o CLI, você pode executar as migrations manualmente:
   - As migrations estão em `supabase/migrations/`
   - Execute no SQL Editor do Supabase na ordem numérica (por timestamp)
   - ⚠️ **Nota**: O método manual não permite controle de versão automático
   
   **Scripts SQL Legados (scripts/)**:
   
   Os scripts em `scripts/` são mantidos para referência histórica, mas 
   **recomenda-se usar o sistema de migrations** em `supabase/migrations/`.

3. **Configurar Primeiro Admin**:
   ```bash
   # Depois de criar sua conta, execute:
   npx tsx scripts/setup-admin.ts <USER_ID>
   # O USER_ID pode ser encontrado no Dashboard do Supabase > Authentication > Users
   ```

### Configuração do Sentry (Opcional)

Para habilitar monitoramento de erros:

1. Crie um projeto no [Sentry](https://sentry.io)
2. Instale a CLI do Sentry:
   ```bash
   npm install -g @sentry/cli
   ```
3. Configure as variáveis de ambiente no `.env.local`
4. Execute o wizard de configuração:
   ```bash
   npx @sentry/wizard@latest -i nextjs
   ```

### Configuração do Upstash Redis (Para Rate Limiting)

O projeto utiliza [Upstash Redis](https://upstash.com/) para implementar rate limiting nas rotas de API, protegendo contra abuso e ataques DDoS.

1. **Criar conta e banco de dados**:
   - Acesse [console.upstash.com](https://console.upstash.com/)
   - Crie uma conta gratuita (plano free disponível)
   - Crie um novo banco de dados Redis

2. **Obter credenciais**:
   - No dashboard do Upstash, vá em "REST API"
   - Copie a `UPSTASH_REDIS_REST_URL`
   - Copie o `UPSTASH_REDIS_REST_TOKEN`

3. **Configurar variáveis de ambiente**:
   - Adicione as variáveis no `.env.local`:
     ```env
     UPSTASH_REDIS_REST_URL=sua-url-do-redis-upstash
     UPSTASH_REDIS_REST_TOKEN=seu-token-do-redis-upstash
     ```

4. **Limites de Rate Limiting**:
   - **Rotas de API gerais**: 100 requisições por 10 segundos por IP/usuário
   - **Criação de usuário** (`/api/admin/create-user`): 5 requisições por 1 minuto por IP/usuário
   - **Rotas administrativas**: 30 requisições por 1 minuto por IP/usuário

   > **Nota**: Se as variáveis de ambiente não estiverem configuradas, o sistema permitirá requisições (mas logará erros). Recomenda-se configurar o Upstash Redis para produção.

## 📜 Scripts Disponíveis

### Desenvolvimento

```bash
# Iniciar servidor de desenvolvimento
npm run dev

# Abrir em http://localhost:3000
```

### Produção

```bash
# Build de produção
npm run build

# Iniciar servidor de produção (após build)
npm run start
```

### Qualidade de Código

```bash
# Executar ESLint
npm run lint
```

### Scripts de Setup

```bash
# Configurar primeiro usuário como admin
npx tsx scripts/setup-admin.ts <USER_ID>
```

### Gerenciamento de Migrations do Banco de Dados

```bash
# Criar nova migration
npm run db:migration:new nome_da_migration

# Listar migrations aplicadas
npm run db:migration:list

# Aplicar migrations pendentes no banco remoto
npm run db:push

# Sincronizar schema local com remoto
npm run db:pull

# Resetar banco local (apaga dados!)
npm run db:reset

# Ver diferenças entre local e remoto
npm run db:diff

# Fazer backup do banco
npm run db:dump
```

📖 **Para mais detalhes sobre backups e rollback, consulte:**
[Guia de Backups e Rollback](./docs/BACKUPS_E_ROLLBACK.md)

## 📁 Estrutura do Projeto

```
renovar-dashboard/
├── app/                    # App Router do Next.js
│   ├── admin/             # Páginas administrativas
│   ├── api/               # API Routes
│   ├── calendario/        # Página de calendário
│   ├── clientes/          # Páginas de clientes
│   ├── costureiras/       # Páginas de costureiras
│   ├── login/             # Página de login
│   ├── relatorios/        # Páginas de relatórios
│   ├── servicos/          # Páginas de serviços
│   ├── layout.tsx         # Layout principal
│   └── page.tsx           # Página inicial (redirect)
├── components/            # Componentes React reutilizáveis
├── hooks/                 # Custom React hooks
├── lib/                   # Utilitários e configurações
├── scripts/               # Scripts SQL legados e TypeScript
│   ├── 001_create_tables.sql          # ⚠️ Usar migrations ao invés disso
│   ├── 002_update_services_structure.sql
│   ├── 003_add_costureira_field.sql
│   ├── 004_create_costureiras_table.sql
│   ├── 005_enable_rls.sql
│   ├── 006_setup_rbac.sql
│   └── setup-admin.ts
├── supabase/              # Configuração e migrations do Supabase
│   └── migrations/       # Migrations versionadas (YYYYMMDDHHMMSS_nome.sql)
├── docs/                  # Documentação adicional
│   └── BACKUPS_E_ROLLBACK.md  # Guia de backups e rollback
├── public/                # Arquivos estáticos
├── proxy.ts               # Next.js proxy (request interception)
├── next.config.ts         # Configuração do Next.js
├── tsconfig.json          # Configuração do TypeScript
└── package.json           # Dependências do projeto
```

## 🚢 Guia de Deployment

### Deploy na Vercel (Recomendado)

1. **Conectar Repositório**:

   - Acesse [vercel.com](https://vercel.com)
   - Importe o repositório do GitHub/GitLab/Bitbucket

2. **Configurar Variáveis de Ambiente**:

   - Na configuração do projeto na Vercel, adicione todas as variáveis do `.env.local`
   - Certifique-se de adicionar as variáveis de produção do Supabase

3. **Configurar Build Settings**:

   - **Framework Preset**: Next.js
   - **Build Command**: `npm run build` (padrão)
   - **Output Directory**: `.next` (padrão)
   - **Install Command**: `npm install` (padrão)

4. **Deploy**:
   - A Vercel detecta automaticamente mudanças na branch principal
   - Para deploy manual, clique em "Deploy"

### Deploy em VPS/Servidor Próprio

1. **Build da Aplicação**:

   ```bash
   npm run build
   ```

2. **Iniciar Servidor**:

   ```bash
   npm run start
   ```

3. **Usar PM2 (Recomendado para produção)**:

   ```bash
   # Instalar PM2
   npm install -g pm2

   # Iniciar aplicação
   pm2 start npm --name "renovar-dashboard" -- start

   # Salvar configuração
   pm2 save
   pm2 startup
   ```

4. **Configurar Nginx (Reverso Proxy)**:

   ```nginx
   server {
       listen 80;
       server_name seu-dominio.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

5. **Configurar SSL com Let's Encrypt**:
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d seu-dominio.com
   ```

### Checklist de Deployment

- [ ] Variáveis de ambiente configuradas
- [ ] Scripts SQL executados no Supabase
- [ ] Primeiro admin configurado
- [ ] Sentry configurado (opcional)
- [ ] Build de produção testado localmente
- [ ] HTTPS configurado
- [ ] Domínio configurado
- [ ] Backups do banco de dados configurados

## 🔧 Troubleshooting

### Problemas Comuns

#### 1. Erro de Conexão com Supabase

**Sintoma**: Erros ao carregar dados ou fazer login

**Solução**:

- Verifique se as variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` estão corretas
- Confirme que o projeto Supabase está ativo
- Verifique as políticas RLS no Supabase

#### 2. Build Falha

**Sintoma**: `npm run build` retorna erros

**Solução**:

```bash
# Limpar cache e node_modules
rm -rf .next node_modules
npm install
npm run build
```

#### 3. Erro de Autenticação

**Sintoma**: Não consegue fazer login

**Solução**:

- Verifique se o email/senha estão corretos
- Confirme que a autenticação está habilitada no Supabase
- Verifique os logs no console do navegador

#### 4. Permissão Negada (403)

**Sintoma**: Erro 403 ao acessar páginas administrativas

**Solução**:

- Confirme que o usuário tem role de admin
- Execute o script `setup-admin.ts` com o ID correto
- Verifique as políticas RLS no Supabase

#### 5. Erro de TypeScript

**Sintoma**: Erros de tipo durante desenvolvimento

**Solução**:

```bash
# Verificar configuração do TypeScript
npx tsc --noEmit

# Limpar cache do TypeScript
rm -rf tsconfig.tsbuildinfo .next
```

### Logs e Debug

- **Logs do Servidor**: Verifique o terminal onde o `npm run dev` está rodando
- **Logs do Cliente**: Abra o DevTools do navegador (F12) > Console
- **Logs do Supabase**: Dashboard do Supabase > Logs
- **Logs do Sentry**: Dashboard do Sentry (se configurado)

## ❓ FAQ

### Como adicionar um novo usuário admin?

Execute o script `setup-admin.ts` com o ID do usuário:

```bash
npx tsx scripts/setup-admin.ts <USER_ID>
```

### Como resetar o banco de dados?

⚠️ **CUIDADO**: Isso apagará todos os dados!

1. Acesse o SQL Editor do Supabase
2. Execute: `DROP SCHEMA public CASCADE; CREATE SCHEMA public;`
3. Execute novamente os scripts SQL na ordem (001 a 006)

### Posso usar outro banco de dados além do Supabase?

O projeto está fortemente integrado com Supabase (autenticação, RLS, APIs). Migrar para outro banco requer refatoração significativa.

### Como desabilitar Sentry?

Remova ou comente as variáveis relacionadas ao Sentry no `.env.local` e no `next.config.ts`.

### A aplicação suporta múltiplos idiomas?

Atualmente, a aplicação está apenas em português. Para adicionar i18n, considere usar `next-intl` ou `next-i18next`.

### Como fazer backup do banco de dados?

**Via Dashboard:**
1. Vá em **Settings** > **Database**
2. Role até **Database Backups**
3. Clique em **Create Backup** ou configure backups automáticos

**Via CLI:**
```bash
npm run db:dump
```

📖 **Para procedimentos completos de backup e rollback, consulte:**
[Guia de Backups e Rollback](./docs/BACKUPS_E_ROLLBACK.md)

### Como atualizar as dependências?

```bash
# Verificar dependências desatualizadas
npm outdated

# Atualizar todas (cuidado com breaking changes)
npm update

# Ou atualizar manualmente no package.json e executar
npm install
```

## 📄 Licença

Este projeto é privado e proprietário.

## 🤝 Suporte

Para problemas e dúvidas:

1. Verifique esta documentação
2. Abra uma issue no repositório

---

**Versão**: 0.1.0  
**Última Atualização**: 02/11/2025
