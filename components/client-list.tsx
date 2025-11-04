"use client";

import { useState, useEffect, useMemo } from "react";
import { formatarCelular, formatarData } from "@/lib/utils-date";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, User, Search } from "lucide-react";
import { WhatsappIcon } from "@/components/icons/whatsapp";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useClientes,
  useDeleteCliente,
  useSearchClientes,
  useServicos,
} from "@/lib/hooks/use-storage";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface ClientListProps {
  refresh: number;
}

export function ClientList({ refresh }: ClientListProps) {
  const { data: clientes = [], isLoading, refetch } = useClientes();
  const deleteCliente = useDeleteCliente();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clienteToDelete, setClienteToDelete] = useState<{
    id: string;
    nome: string;
  } | null>(null);
  const { data: servicos = [] } = useServicos();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedClienteId, setSelectedClienteId] = useState<string | null>(null);

  // Busca com debounce
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const handle = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(handle);
  }, [search]);

  const { data: searchResults = [], isLoading: isSearching } =
    useSearchClientes(debouncedSearch);

  // Filtros
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [initial, setInitial] = useState<string>("todos");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  // Paginação
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Refetch quando o refresh mudar
  useEffect(() => {
    if (refresh > 0) {
      refetch();
    }
  }, [refresh, refetch]);

  const handleDeleteClick = (id: string, nome: string) => {
    setClienteToDelete({ id, nome });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!clienteToDelete) return;

    try {
      await deleteCliente.mutateAsync(clienteToDelete.id);
      toast.success(`${clienteToDelete.nome} foi removido com sucesso.`);
      setDeleteDialogOpen(false);
      setClienteToDelete(null);
    } catch {
      // Erro já é tratado pelo hook
    }
  };

  const isDeleting = deleteCliente.isPending;

  // Render control moved below to keep hooks at top-level

  const fonteDados = debouncedSearch.length >= 2 ? searchResults : clientes;

  const clientesFiltrados = useMemo(() => {
    let lista = [...fonteDados];

    // Filtro por inicial do nome
    if (initial !== "todos") {
      const letra = initial.toLowerCase();
      lista = lista.filter((c) =>
        (c.nomeCompleto || "").trim().toLowerCase().startsWith(letra)
      );
    }

    // Filtro por período de criação (inclui ambos extremos)
    if (startDate) {
      const start = new Date(startDate + "T00:00:00");
      lista = lista.filter((c) => new Date(c.criadoEm) >= start);
    }
    if (endDate) {
      const end = new Date(endDate + "T23:59:59");
      lista = lista.filter((c) => new Date(c.criadoEm) <= end);
    }

    // Ordenação
    lista.sort((a, b) => {
      const diff =
        new Date(a.criadoEm).getTime() - new Date(b.criadoEm).getTime();
      return sortOrder === "asc" ? diff : -diff;
    });

    return lista;
  }, [fonteDados, initial, startDate, endDate, sortOrder]);

  // Página atual sempre validada com total

  const totalItens = clientesFiltrados.length;
  const totalPaginas = Math.max(1, Math.ceil(totalItens / pageSize));
  const currentPage = Math.min(page, totalPaginas);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItens);
  const clientesPaginados = useMemo(
    () => clientesFiltrados.slice(startIndex, endIndex),
    [clientesFiltrados, startIndex, endIndex]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clientes Cadastrados</CardTitle>
        <CardDescription>{clientes.length} cliente(s) no total</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex items-center justify-center py-6">
            <p
              className="text-muted-foreground"
              aria-live="polite"
              aria-busy="true"
            >
              Carregando clientes...
            </p>
          </div>
        )}
        {/* Barra de busca e filtros */}
        <div className="flex flex-col gap-3 mb-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-end">
            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <Label htmlFor="search">Buscar (nome ou telefone)</Label>
              <Input
                id="search"
                placeholder="Ex.: Maria ou (17) 91234-5678"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                aria-label="Buscar clientes por nome ou telefone"
              />
              {debouncedSearch.length >= 2 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {isSearching
                    ? "Buscando..."
                    : `${clientesFiltrados.length} resultado(s)`}
                </p>
              )}
            </div>

            <div className="w-full md:w-[180px] flex flex-col gap-2">
              <Label>Ordenar por</Label>
              <Select
                value={sortOrder}
                onValueChange={(v) => {
                  setSortOrder(v as "asc" | "desc");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Ordenação" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">Mais recentes</SelectItem>
                  <SelectItem value="asc">Mais antigos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full md:w-[140px] flex flex-col gap-2">
              <Label>Inicial</Label>
              <Select
                value={initial}
                onValueChange={(v) => {
                  setInitial(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Inicial" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todas</SelectItem>
                  {Array.from({ length: 26 }).map((_, i) => {
                    const letter = String.fromCharCode(65 + i);
                    return (
                      <SelectItem key={letter} value={letter.toLowerCase()}>
                        {letter}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="startDate">Desde</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="endDate">Até</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </div>

        <div className="h-px bg-border my-4" role="separator" />

        {/* Empty state quando não há clientes cadastrados (fora de busca) */}
        {!isLoading && clientes.length === 0 && debouncedSearch.length < 2 && (
          <div className="flex flex-col items-center justify-center py-12">
            <User
              className="h-12 w-12 text-muted-foreground mb-4"
              aria-hidden="true"
            />
            <p className="text-muted-foreground text-center" role="status">
              Nenhum cliente cadastrado ainda.
              <br />
              Adicione seu primeiro cliente acima.
            </p>
          </div>
        )}

        {/* Controles de paginação (topo) */}
        {totalItens > 0 && (
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-3">
            <p className="text-sm text-muted-foreground">
              {`Mostrando ${startIndex + 1}–${endIndex} de ${totalItens}`}
            </p>
            <div className="flex items-center gap-2">
              <Label className="whitespace-nowrap">Itens por página</Label>
              <Select
                value={String(pageSize)}
                onValueChange={(v) => {
                  setPageSize(parseInt(v));
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[100px]">
                  <SelectValue placeholder="Itens" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2 ml-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                >
                  Anterior
                </Button>
                <span className="text-sm text-muted-foreground">
                  {currentPage} / {totalPaginas}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPaginas, p + 1))}
                  disabled={currentPage >= totalPaginas}
                >
                  Próxima
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {!isLoading &&
            fonteDados.length === 0 &&
            debouncedSearch.length >= 2 && (
              <p className="text-muted-foreground py-4">
                Nenhum resultado para a busca.
              </p>
            )}
          {clientesPaginados.map((cliente) => (
            <div
              key={cliente.id}
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
            >
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{cliente.nomeCompleto}</h3>
                <p className="text-sm text-muted-foreground">
                  {formatarCelular(cliente.celular)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Cliente desde {formatarData(cliente.criadoEm)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSelectedClienteId(cliente.id);
                  setDetailsOpen(true);
                }}
                className="ml-2 cursor-pointer hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded-md transition-colors"
                aria-label={`Ver detalhes de ${cliente.nomeCompleto}`}
                title="Ver detalhes"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  const numero = (cliente.celular || "").replace(/\D/g, "");
                  if (!numero) return;
                  const firstName =
                    (cliente.nomeCompleto || "").split(" ")[0] || "";
                  const text = encodeURIComponent(
                    `Olá ${firstName}, tudo bem?`
                  );
                  const url = `https://wa.me/55${numero}?text=${text}`;
                  window.open(url, "_blank", "noopener,noreferrer");
                }}
                className="ml-2 cursor-pointer text-green-600 hover:text-green-800 hover:bg-green-100 dark:hover:bg-green-900/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700/30 rounded-md transition-colors"
                aria-label={`WhatsApp para ${cliente.nomeCompleto}`}
                title="Abrir WhatsApp"
              >
                <WhatsappIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() =>
                  handleDeleteClick(cliente.id, cliente.nomeCompleto)
                }
                className="ml-2 cursor-pointer text-destructive hover:text-destructive hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/30 rounded-md transition-colors"
                aria-label={`Excluir cliente ${cliente.nomeCompleto}`}
                title="Excluir cliente"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>

        {/* Controles de paginação (base) */}
        {totalItens > 0 && (
          <div className="flex items-center justify-between gap-3 mt-4">
            <p className="text-sm text-muted-foreground">
              {`Mostrando ${startIndex + 1}–${endIndex} de ${totalItens}`}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
              >
                Anterior
              </Button>
              <span className="text-sm text-muted-foreground">
                {currentPage} / {totalPaginas}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPaginas, p + 1))}
                disabled={currentPage >= totalPaginas}
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              {clienteToDelete && (
                <p>
                  Tem certeza que deseja excluir{" "}
                  <strong>{clienteToDelete.nome}</strong>?<br />
                  <br />
                  Todos os serviços deste cliente também serão removidos.
                  <br />
                  Esta ação não pode ser desfeita.
                </p>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setClienteToDelete(null)}
              disabled={isDeleting}
              className="cursor-pointer disabled:cursor-not-allowed"
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isDeleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal de detalhes do cliente */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhes do Cliente</DialogTitle>
            <DialogDescription>
              Informações e histórico de serviços do cliente selecionado
            </DialogDescription>
          </DialogHeader>
          {(() => {
            const clienteSel =
              clientes.find((c) => c.id === selectedClienteId) || null;
            const historico = servicos.filter(
              (s) => s.clienteId === selectedClienteId
            );
            if (!clienteSel) {
              return (
                <p className="text-sm text-muted-foreground">
                  Nenhum cliente selecionado.
                </p>
              );
            }
            return (
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="font-medium">{clienteSel.nomeCompleto}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatarCelular(clienteSel.celular)} • Cliente desde {formatarData(clienteSel.criadoEm)}
                  </p>
                </div>
                <div className="h-px bg-border" />
                <div className="space-y-2">
                  <p className="font-medium">Histórico de Serviços</p>
                  {historico.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Nenhum serviço encontrado para este cliente.
                    </p>
                  ) : (
                    <div className="max-h-[60vh] overflow-y-auto space-y-2">
                      {historico.map((s) => (
                        <div
                          key={s.id}
                          className="rounded-md border p-3 bg-card"
                        >
                          <p className="text-sm">
                            <span className="font-medium">Tipos:</span> {s.tiposServico.join(", ")}
                          </p>
                          {s.detalhesAdicionais && (
                            <p className="text-sm">
                              <span className="font-medium">Detalhes:</span> {s.detalhesAdicionais}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            Status: {s.status} • Prazo: {formatarData(s.prazo)} • Criado: {formatarData(s.criadoEm)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setDetailsOpen(false)}
                    aria-label="Fechar detalhes do cliente"
                  >
                    Fechar
                  </Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
