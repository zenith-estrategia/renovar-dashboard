-- Criar tabela de clientes
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  created_at timestamp with time zone default now()
);

-- Criar tabela de serviços
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  description text not null,
  deadline timestamp with time zone not null,
  status text not null default 'pending',
  created_at timestamp with time zone default now()
);

-- Criar índices para melhor performance
create index if not exists idx_services_client_id on public.services(client_id);
create index if not exists idx_services_deadline on public.services(deadline);
create index if not exists idx_clients_phone on public.clients(phone);
create index if not exists idx_clients_name on public.clients(full_name);

-- Habilitar RLS (Row Level Security)
alter table public.clients enable row level security;
alter table public.services enable row level security;

-- Políticas RLS - permitir acesso público para este MVP
-- Em produção, você deve adicionar autenticação e restringir o acesso
create policy "Allow public access to clients"
  on public.clients for all
  using (true)
  with check (true);

create policy "Allow public access to services"
  on public.services for all
  using (true)
  with check (true);

