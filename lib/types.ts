export interface Cliente {
  id: string;
  full_name: string;
  phone: string;
  created_at: string;
}

export const TIPOS_SERVICO = [
  "Barra",
  "Ziper",
  "Ajuste",
  "Redução",
  "Aumento",
  "Adição",
  "Reforma",
  "Feito do zero",
  "Botão",
  "Protótipo",
] as const;

export type TipoServico = (typeof TIPOS_SERVICO)[number];

export interface Costureira {
  id: string;
  name: string;
  active: boolean;
  created_at: string;
}

export interface Servico {
  id: string;
  client_id: string;
  service_types: string[];
  additional_details: string;
  costureira?: string;
  deadline: string;
  status: "pending" | "in-progress" | "completed";
  created_at: string;
}

export const COSTUREIRAS = [
  "Maria Silva",
  "Ana Santos",
  "Joana Costa",
  "Carla Oliveira",
] as const;

export type TipoCostureira = (typeof COSTUREIRAS)[number];

export interface ClienteDisplay {
  id: string;
  nomeCompleto: string;
  celular: string;
  criadoEm: string;
}

export interface ServicoDisplay {
  id: string;
  clienteId: string;
  clienteNome: string;
  tiposServico: string[];
  detalhesAdicionais: string;
  costureira?: string;
  prazo: string;
  status: "pendente" | "em-andamento" | "concluido";
  criadoEm: string;
}

// Tipo para Serviço com relação de Cliente (usado em queries com join)
export interface ServicoWithClient extends Servico {
  clients: {
    full_name: string;
  } | null;
}

// Tipo para atualizações no banco de dados
export interface ServicoUpdate {
  service_types?: string[];
  additional_details?: string;
  costureira?: string;
  deadline?: string;
  status?: "pending" | "in-progress" | "completed";
}
