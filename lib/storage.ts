import { createClient } from "./supabase/client";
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
import { ValidationError } from "./errors";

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

export const storage = {
  // Clientes
  getClientes: async (): Promise<ClienteDisplay[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (error) {
      logError("Erro ao buscar clientes", error, { operation: "getClientes" });
      throw new StorageReadError(
        "Falha ao buscar clientes",
        "getClientes",
        error
      );
    }

    return (data || []).map(clienteToDisplay);
  },

  searchClientes: async (query: string): Promise<ClienteDisplay[]> => {
    const supabase = createClient();
    const digits = query.replace(/[^0-9]/g, "");
    const phoneClause = digits
      ? `phone.ilike.%${query}%,phone.ilike.%${digits}%`
      : `phone.ilike.%${query}%`;
    const orClause = `full_name.ilike.%${query}%,${phoneClause}`;
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .is("deleted_at", null)
      .or(orClause)
      .order("created_at", { ascending: false });

    if (error) {
      logError("Erro ao buscar clientes", error, {
        operation: "searchClientes",
        query,
      });
      throw new StorageReadError(
        "Falha ao buscar clientes",
        "searchClientes",
        error,
        { query }
      );
    }

    return (data || []).map(clienteToDisplay);
  },

  addCliente: async (cliente: {
    nomeCompleto: string;
    celular: string;
  }): Promise<ClienteDisplay> => {
    const supabase = createClient();

    // Verificação de unicidade por celular antes de inserir
    const { data: existing, error: existsError } = await supabase
      .from("clients")
      .select("id")
      .eq("phone", cliente.celular)
      .limit(1)
      .maybeSingle();

    if (existsError) {
      logError("Erro ao verificar celular existente", existsError, {
        operation: "addCliente",
        check: "phone_exists",
        cliente,
      });
      // Não impede o fluxo; a constraint única no DB cobrirá duplicados
    }

    if (existing) {
      throw new ValidationError(
        "Já existe um cliente cadastrado com este celular.",
        "celular",
        cliente.celular
      );
    }

    const { data, error } = await supabase
      .from("clients")
      .insert({
        full_name: cliente.nomeCompleto,
        phone: cliente.celular,
      })
      .select()
      .single();

    if (error) {
      logError("Erro ao adicionar cliente", error, {
        operation: "addCliente",
        cliente,
      });
      // Trata erro de violação de unicidade do banco
      const message = (typeof error === "object" && error && (error as any).message) || "";
      if (message && /duplicate key|unique constraint/i.test(message)) {
        throw new ValidationError(
          "Já existe um cliente cadastrado com este celular.",
          "celular",
          cliente.celular
        );
      }
      throw new StorageWriteError("Falha ao adicionar cliente", "addCliente", error, {
        cliente,
      });
    }

    if (!data) {
      throw new StorageWriteError(
        "Dados não retornados após inserção",
        "addCliente",
        undefined,
        { cliente }
      );
    }

    return clienteToDisplay(data);
  },

  deleteCliente: async (id: string): Promise<void> => {
    const supabase = createClient();
    const { error } = await supabase
      .from("clients")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      logError("Erro ao deletar cliente", error, {
        operation: "deleteCliente",
        clienteId: id,
      });
      throw new StorageDeleteError(
        "Falha ao deletar cliente",
        "deleteCliente",
        error,
        { clienteId: id }
      );
    }
  },

  // Costureiras
  getCostureiras: async (): Promise<Costureira[]> => {
    const supabase = createClient();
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

  addCostureira: async (name: string): Promise<Costureira> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("costureiras")
      .insert({ name, active: true })
      .select()
      .single();

    if (error) {
      logError("Erro ao adicionar costureira", error, {
        operation: "addCostureira",
        name,
      });
      throw new StorageWriteError(
        "Falha ao adicionar costureira",
        "addCostureira",
        error,
        { name }
      );
    }

    if (!data) {
      throw new StorageWriteError(
        "Dados não retornados após inserção",
        "addCostureira",
        undefined,
        { name }
      );
    }

    return data;
  },

  updateCostureira: async (id: string, name: string): Promise<void> => {
    const supabase = createClient();
    const { error } = await supabase
      .from("costureiras")
      .update({ name })
      .eq("id", id);

    if (error) {
      logError("Erro ao atualizar costureira", error, {
        operation: "updateCostureira",
        costureiraId: id,
        name,
      });
      throw new StorageWriteError(
        "Falha ao atualizar costureira",
        "updateCostureira",
        error,
        { costureiraId: id, name }
      );
    }
  },

  deleteCostureira: async (id: string): Promise<void> => {
    const supabase = createClient();
    // Soft delete - just mark as inactive
    const { error } = await supabase
      .from("costureiras")
      .update({ active: false })
      .eq("id", id);

    if (error) {
      logError("Erro ao deletar costureira", error, {
        operation: "deleteCostureira",
        costureiraId: id,
      });
      throw new StorageDeleteError(
        "Falha ao deletar costureira",
        "deleteCostureira",
        error,
        { costureiraId: id }
      );
    }
  },

  // Serviços
  getServicos: async (): Promise<ServicoDisplay[]> => {
    const supabase = createClient();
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
      logError("Erro ao buscar serviços", error, { operation: "getServicos" });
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

  addServico: async (servico: {
    clienteId: string;
    tiposServico: string[];
    detalhesAdicionais: string;
    costureira?: string;
    prazo: string;
  }): Promise<ServicoDisplay> => {
    const supabase = createClient();

    // Buscar nome do cliente
    const { data: clientData, error: clientError } = await supabase
      .from("clients")
      .select("full_name")
      .eq("id", servico.clienteId)
      .is("deleted_at", null)
      .single();

    if (clientError) {
      logError("Erro ao buscar cliente para serviço", clientError, {
        operation: "addServico",
        clienteId: servico.clienteId,
      });
      // Não falhamos aqui, apenas usamos nome padrão
    }

    if (!clientData) {
      throw new ValidationError(
        "Não é possível adicionar serviço para um cliente inexistente ou arquivado.",
        "clienteId",
        servico.clienteId
      );
    }

    const { data, error } = await supabase
      .from("services")
      .insert({
        client_id: servico.clienteId,
        service_types: servico.tiposServico,
        additional_details: servico.detalhesAdicionais,
        costureira: servico.costureira,
        deadline: servico.prazo,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      logError("Erro ao adicionar serviço", error, {
        operation: "addServico",
        servico,
      });
      throw new StorageWriteError(
        "Falha ao adicionar serviço",
        "addServico",
        error,
        { servico }
      );
    }

    if (!data) {
      throw new StorageWriteError(
        "Dados não retornados após inserção",
        "addServico",
        undefined,
        { servico }
      );
    }

    return servicoToDisplay(
      data,
      clientData?.full_name || "Cliente desconhecido"
    );
  },

  updateServico: async (
    id: string,
    updates: Partial<ServicoDisplay>
  ): Promise<void> => {
    const supabase = createClient();

    const dbUpdates: ServicoUpdate = {};
    if (updates.tiposServico) dbUpdates.service_types = updates.tiposServico;
    if (updates.detalhesAdicionais)
      dbUpdates.additional_details = updates.detalhesAdicionais;
    if (updates.costureira !== undefined)
      dbUpdates.costureira = updates.costureira;
    if (updates.prazo) dbUpdates.deadline = updates.prazo;
    if (updates.status) {
      const statusMap: Record<
        "pendente" | "em-andamento" | "concluido",
        "pending" | "in-progress" | "completed"
      > = {
        pendente: "pending",
        "em-andamento": "in-progress",
        concluido: "completed",
      };
      dbUpdates.status = statusMap[updates.status];
    }

    const { error } = await supabase
      .from("services")
      .update(dbUpdates)
      .eq("id", id);

    if (error) {
      logError("Erro ao atualizar serviço", error, {
        operation: "updateServico",
        servicoId: id,
        updates,
      });
      throw new StorageWriteError(
        "Falha ao atualizar serviço",
        "updateServico",
        error,
        { servicoId: id, updates }
      );
    }
  },

  deleteServico: async (id: string): Promise<void> => {
    const supabase = createClient();
    const { error } = await supabase.from("services").delete().eq("id", id);

    if (error) {
      logError("Erro ao deletar serviço", error, {
        operation: "deleteServico",
        servicoId: id,
      });
      throw new StorageDeleteError(
        "Falha ao deletar serviço",
        "deleteServico",
        error,
        { servicoId: id }
      );
    }
  },
};
