-- Adicionar coluna para tipos de serviço (array de texto)
alter table public.services 
add column if not exists service_types text[] not null default '{}';

-- Renomear coluna description para additional_details
alter table public.services 
rename column description to additional_details;

-- Atualizar descrição da coluna
comment on column public.services.service_types is 'Tipos de serviço selecionados: Barra, Ziper, Ajuste, etc.';
comment on column public.services.additional_details is 'Detalhes adicionais sobre o serviço';

