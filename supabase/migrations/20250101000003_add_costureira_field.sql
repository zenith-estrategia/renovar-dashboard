-- Adiciona campo de costureira aos serviços
-- Corrigido nome da tabela de 'servicos' para 'public.services'
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS costureira TEXT;

-- Comentário explicativo
COMMENT ON COLUMN public.services.costureira IS 'Nome da costureira responsável pelo serviço';

