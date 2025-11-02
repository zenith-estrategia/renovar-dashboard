"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { storage } from "@/lib/storage";
import type { ClienteDisplay, ServicoDisplay, Costureira } from "@/lib/types";
import { toast } from "sonner";
import { getUserFriendlyErrorMessage } from "@/lib/errors";

// Query Keys
export const queryKeys = {
  clientes: ["clientes"] as const,
  clientesSearch: (query: string) => ["clientes", "search", query] as const,
  servicos: ["servicos"] as const,
  costureiras: ["costureiras"] as const,
};

// Clientes
export function useClientes() {
  return useQuery({
    queryKey: queryKeys.clientes,
    queryFn: () => storage.getClientes(),
    staleTime: 2 * 60 * 1000, // 2 minutos
    gcTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useSearchClientes(query: string) {
  return useQuery({
    queryKey: queryKeys.clientesSearch(query),
    queryFn: () => storage.searchClientes(query),
    enabled: query.length >= 2, // Mínimo 2 caracteres para buscar
    staleTime: 1 * 60 * 1000, // 1 minuto
    gcTime: 2 * 60 * 1000, // 2 minutos
  });
}

export function useAddCliente() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cliente: { nomeCompleto: string; celular: string }) =>
      storage.addCliente(cliente),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clientes });
      toast.success("Cliente adicionado com sucesso!");
    },
    onError: (error) => {
      const errorMessage = getUserFriendlyErrorMessage(error);
      toast.error(errorMessage);
    },
  });
}

export function useDeleteCliente() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => storage.deleteCliente(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clientes });
    },
    onError: (error) => {
      const errorMessage = getUserFriendlyErrorMessage(error);
      toast.error(errorMessage);
    },
  });
}

// Serviços
export function useServicos() {
  return useQuery({
    queryKey: queryKeys.servicos,
    queryFn: () => storage.getServicos(),
    staleTime: 1 * 60 * 1000, // 1 minuto (dados mais dinâmicos)
    gcTime: 3 * 60 * 1000, // 3 minutos
  });
}

export function useAddServico() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (servico: {
      clienteId: string;
      tiposServico: string[];
      detalhesAdicionais: string;
      costureira?: string;
      prazo: string;
    }) => storage.addServico(servico),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servicos });
      toast.success("Serviço adicionado com sucesso!");
    },
    onError: (error) => {
      const errorMessage = getUserFriendlyErrorMessage(error);
      toast.error(errorMessage);
    },
  });
}

export function useUpdateServico() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<ServicoDisplay>;
    }) => storage.updateServico(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servicos });
    },
    onError: (error) => {
      const errorMessage = getUserFriendlyErrorMessage(error);
      toast.error(errorMessage);
    },
  });
}

export function useDeleteServico() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => storage.deleteServico(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servicos });
      toast.success("Serviço removido com sucesso!");
    },
    onError: (error) => {
      const errorMessage = getUserFriendlyErrorMessage(error);
      toast.error(errorMessage);
    },
  });
}

// Costureiras
export function useCostureiras() {
  return useQuery({
    queryKey: queryKeys.costureiras,
    queryFn: () => storage.getCostureiras(),
    staleTime: 5 * 60 * 1000, // 5 minutos (dados raramente mudam)
    gcTime: 10 * 60 * 1000, // 10 minutos
  });
}

export function useAddCostureira() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => storage.addCostureira(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.costureiras });
      toast.success("Costureira adicionada com sucesso!");
    },
    onError: (error) => {
      const errorMessage = getUserFriendlyErrorMessage(error);
      toast.error(errorMessage);
    },
  });
}

export function useUpdateCostureira() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      storage.updateCostureira(id, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.costureiras });
    },
    onError: (error) => {
      const errorMessage = getUserFriendlyErrorMessage(error);
      toast.error(errorMessage);
    },
  });
}

export function useDeleteCostureira() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => storage.deleteCostureira(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.costureiras });
      toast.success("Costureira removida com sucesso!");
    },
    onError: (error) => {
      const errorMessage = getUserFriendlyErrorMessage(error);
      toast.error(errorMessage);
    },
  });
}

