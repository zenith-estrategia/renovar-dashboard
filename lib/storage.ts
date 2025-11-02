import { createClient } from "./supabase/client";
import type {
  Cliente,
  Servico,
  ClienteDisplay,
  ServicoDisplay,
  Costureira,
} from "./types";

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
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao buscar clientes:", error);
      return [];
    }

    return (data || []).map(clienteToDisplay);
  },

  searchClientes: async (query: string): Promise<ClienteDisplay[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .or(`full_name.ilike.%${query}%,phone.ilike.%${query}%`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao buscar clientes:", error);
      return [];
    }

    return (data || []).map(clienteToDisplay);
  },

  addCliente: async (cliente: {
    nomeCompleto: string;
    celular: string;
  }): Promise<ClienteDisplay | null> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("clients")
      .insert({
        full_name: cliente.nomeCompleto,
        phone: cliente.celular,
      })
      .select()
      .single();

    if (error) {
      console.error("Erro ao adicionar cliente:", error);
      return null;
    }

    return clienteToDisplay(data);
  },

  deleteCliente: async (id: string): Promise<boolean> => {
    const supabase = createClient();
    const { error } = await supabase.from("clients").delete().eq("id", id);

    if (error) {
      console.error("Erro ao deletar cliente:", error);
      return false;
    }

    return true;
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
      console.error("Erro ao buscar costureiras:", error);
      return [];
    }

    return data || [];
  },

  addCostureira: async (name: string): Promise<Costureira | null> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("costureiras")
      .insert({ name, active: true })
      .select()
      .single();

    if (error) {
      console.error("Erro ao adicionar costureira:", error);
      return null;
    }

    return data;
  },

  updateCostureira: async (id: string, name: string): Promise<boolean> => {
    const supabase = createClient();
    const { error } = await supabase
      .from("costureiras")
      .update({ name })
      .eq("id", id);

    if (error) {
      console.error("Erro ao atualizar costureira:", error);
      return false;
    }

    return true;
  },

  deleteCostureira: async (id: string): Promise<boolean> => {
    const supabase = createClient();
    // Soft delete - just mark as inactive
    const { error } = await supabase
      .from("costureiras")
      .update({ active: false })
      .eq("id", id);

    if (error) {
      console.error("Erro ao deletar costureira:", error);
      return false;
    }

    return true;
  },

  // Serviços
  getServicos: async (): Promise<ServicoDisplay[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("services")
      .select(
        `
        *,
        clients (
          full_name
        )
      `
      )
      .order("deadline", { ascending: true });

    if (error) {
      console.error("Erro ao buscar serviços:", error);
      return [];
    }

    return (data || []).map((s: any) =>
      servicoToDisplay(s, s.clients?.full_name || "Cliente desconhecido")
    );
  },

  addServico: async (servico: {
    clienteId: string;
    tiposServico: string[];
    detalhesAdicionais: string;
    costureira?: string;
    prazo: string;
  }): Promise<ServicoDisplay | null> => {
    const supabase = createClient();

    // Buscar nome do cliente
    const { data: clientData } = await supabase
      .from("clients")
      .select("full_name")
      .eq("id", servico.clienteId)
      .single();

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
      console.error("Erro ao adicionar serviço:", error);
      return null;
    }

    return servicoToDisplay(
      data,
      clientData?.full_name || "Cliente desconhecido"
    );
  },

  updateServico: async (
    id: string,
    updates: Partial<ServicoDisplay>
  ): Promise<boolean> => {
    const supabase = createClient();

    const dbUpdates: any = {};
    if (updates.tiposServico) dbUpdates.service_types = updates.tiposServico;
    if (updates.detalhesAdicionais)
      dbUpdates.additional_details = updates.detalhesAdicionais;
    if (updates.costureira !== undefined)
      dbUpdates.costureira = updates.costureira;
    if (updates.prazo) dbUpdates.deadline = updates.prazo;
    if (updates.status) {
      const statusMap = {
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
      console.error("Erro ao atualizar serviço:", error);
      return false;
    }

    return true;
  },

  deleteServico: async (id: string): Promise<boolean> => {
    const supabase = createClient();
    const { error } = await supabase.from("services").delete().eq("id", id);

    if (error) {
      console.error("Erro ao deletar serviço:", error);
      return false;
    }

    return true;
  },
};
