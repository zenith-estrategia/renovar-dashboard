import { unstable_cache } from "next/cache";
import { createClient } from "./supabase/server";
import type {
  Cliente,
  Servico,
  ClienteDisplay,
  ServicoDisplay,
  Costureira,
  ServicoWithClient,
  ServicoUpdate,
} from "./types";
import { logError } from "./logger";
import {
  StorageReadError,
  StorageWriteError,
  StorageDeleteError,
} from "./errors";

// Funções auxiliares para converter entre DB e Display
function clienteToDisplay(cliente: Cliente): ClienteDisplay {
  return {
    id: cliente.id,
    nomeCompleto: cliente.full_name,
    celular: cliente.phone,
    criadoEm: cliente.created_at,
  };
}

function servicoToDisplay(
  servico: Servico,
  clienteNome: string
): ServicoDisplay {
  const statusMap = {
    pending: "pendente" as const,
    "in-progress": "em-andamento" as const,
    completed: "concluido" as const,
  };

  return {
    id: servico.id,
    clienteId: servico.client_id,
    clienteNome,
    tiposServico: servico.service_types,
    detalhesAdicionais: servico.additional_details,
    costureira: servico.costureira,
    prazo: servico.deadline,
    status: statusMap[servico.status],
    criadoEm: servico.created_at,
  };
}

// Cache helper para queries de leitura
function cachedQuery<T>(
  queryFn: () => Promise<T>,
  tags: string[],
  revalidate: number = 60 // 1 minuto por padrão
): Promise<T> {
  return unstable_cache(
    queryFn,
    tags,
    {
      revalidate,
      tags,
    }
  )();
}

export const storageServer = {
  // Clientes - com cache de 2 minutos
  getClientes: async (): Promise<ClienteDisplay[]> => {
    return cachedQuery(
      async () => {
        const supabase = await createClient();
        const { data, error } = await supabase
          .from("clients")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          logError("Erro ao buscar clientes", error, {
            operation: "getClientes",
          });
          throw new StorageReadError(
            "Falha ao buscar clientes",
            "getClientes",
            error
          );
        }

        return (data || []).map(clienteToDisplay);
      },
      ["clientes"],
      120 // 2 minutos
    );
  },

  // Serviços - com cache de 1 minuto (dados mais dinâmicos)
  getServicos: async (): Promise<ServicoDisplay[]> => {
    return cachedQuery(
      async () => {
        const supabase = await createClient();
        const { data, error } = await supabase
          .from("services")
          .select(
            `
            *,
            clients!inner (
              full_name
            )
          `
          )
          .is("clients.deleted_at", null)
          .order("deadline", { ascending: true });

        if (error) {
          logError("Erro ao buscar serviços", error, {
            operation: "getServicos",
          });
          throw new StorageReadError(
            "Falha ao buscar serviços",
            "getServicos",
            error
          );
        }

        return (data || []).map((s: ServicoWithClient) =>
          servicoToDisplay(s, s.clients?.full_name || "Cliente desconhecido")
        );
      },
      ["servicos"],
      60 // 1 minuto
    );
  },

  // Costureiras - com cache de 5 minutos (dados raramente mudam)
  getCostureiras: async (): Promise<Costureira[]> => {
    return cachedQuery(
      async () => {
        const supabase = await createClient();
        const { data, error } = await supabase
          .from("costureiras")
          .select("*")
          .eq("active", true)
          .order("name", { ascending: true });

        if (error) {
          logError("Erro ao buscar costureiras", error, {
            operation: "getCostureiras",
          });
          throw new StorageReadError(
            "Falha ao buscar costureiras",
            "getCostureiras",
            error
          );
        }

        return data || [];
      },
      ["costureiras"],
      300 // 5 minutos
    );
  },
};

