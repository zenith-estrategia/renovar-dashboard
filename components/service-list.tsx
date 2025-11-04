"use client";

import { useState, useEffect, useMemo } from "react";
import type { ServicoDisplay } from "@/lib/types";
import { formatarData, diasRestantes } from "@/lib/utils-date";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Clock, CheckCircle2, Circle, Search } from "lucide-react";
import { toast } from "sonner";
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
  useServicos,
  useUpdateServico,
  useDeleteServico,
} from "@/lib/hooks/use-storage";

interface ServiceListProps {
  refresh: number;
}

export function ServiceList({ refresh }: ServiceListProps) {
  const { data: servicos = [], isLoading, refetch } = useServicos();
  const updateServico = useUpdateServico();
  const deleteServico = useDeleteServico();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [servicoToDelete, setServicoToDelete] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Busca com debounce
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const handle = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(handle);
  }, [search]);

  // Filtros
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [costureiraFilter, setCostureiraFilter] = useState<string>("todos");
  const [tipoServicoFilter, setTipoServicoFilter] = useState<string>("todos");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [sortBy, setSortBy] = useState<"prazo" | "cliente" | "criado">("prazo");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Refetch quando o refresh mudar
  useEffect(() => {
    if (refresh > 0) {
      refetch();
    }
  }, [refresh, refetch]);

  const handleStatusChange = async (
    id: string,
    status: ServicoDisplay["status"]
  ) => {
    try {
      await updateServico.mutateAsync({ id, updates: { status } });
      toast.success("O status do serviço foi alterado com sucesso.");
    } catch {
      // Erro já é tratado pelo hook
    }
  };

  const handleDeleteClick = (id: string) => {
    setServicoToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!servicoToDelete) return;

    try {
      await deleteServico.mutateAsync(servicoToDelete);
      setDeleteDialogOpen(false);
      setServicoToDelete(null);
    } catch {
      // Erro já é tratado pelo hook
    }
  };

  const isDeleting = deleteServico.isPending;

  const getPrazoVariant = (prazo: string, status: ServicoDisplay["status"]) => {
    if (status === "concluido") return "default";
    const dias = diasRestantes(prazo);
    if (dias < 0) return "destructive";
    if (dias <= 2) return "secondary";
    return "outline";
  };

  const getPrazoTexto = (prazo: string, status: ServicoDisplay["status"]) => {
    if (status === "concluido") return formatarData(prazo);
    const dias = diasRestantes(prazo);
    if (dias < 0) return `Atrasado ${Math.abs(dias)} dia(s)`;
    if (dias === 0) return "Vence hoje";
    if (dias === 1) return "Vence amanhã";
    return `${dias} dias restantes`;
  };

  const getStatusTriggerClasses = (status: ServicoDisplay["status"]) => {
    switch (status) {
      case "pendente":
        return "bg-slate-100 text-slate-800 border-slate-300";
      case "em-andamento":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "concluido":
        return "bg-green-100 text-green-800 border-green-300";
      default:
        return "";
    }
  };

  const getStatusOptionTextClasses = (status: ServicoDisplay["status"]) => {
    switch (status) {
      case "pendente":
        return "text-slate-700";
      case "em-andamento":
        return "text-amber-700";
      case "concluido":
        return "text-green-700";
      default:
        return "";
    }
  };

  // Obter lista única de costureiras e tipos de serviço
  const costureirasUnicas = useMemo(() => {
    const costureiras = new Set<string>();
    servicos.forEach((s) => {
      if (s.costureira) {
        costureiras.add(s.costureira);
      }
    });
    return Array.from(costureiras).sort();
  }, [servicos]);

  const tiposServicoUnicos = useMemo(() => {
    const tipos = new Set<string>();
    servicos.forEach((s) => {
      s.tiposServico.forEach((tipo) => tipos.add(tipo));
    });
    return Array.from(tipos).sort();
  }, [servicos]);

  // Filtragem e busca
  const servicosFiltrados = useMemo(() => {
    let lista = [...servicos];

    // Busca por texto (cliente, tipo de serviço, detalhes, costureira)
    if (debouncedSearch.length >= 2) {
      const searchLower = debouncedSearch.toLowerCase();
      lista = lista.filter((s) => {
        const matchCliente = s.clienteNome.toLowerCase().includes(searchLower);
        const matchTipos = s.tiposServico.some((tipo) =>
          tipo.toLowerCase().includes(searchLower)
        );
        const matchDetalhes = s.detalhesAdicionais
          ?.toLowerCase()
          .includes(searchLower);
        const matchCostureira = s.costureira
          ?.toLowerCase()
          .includes(searchLower);
        return matchCliente || matchTipos || matchDetalhes || matchCostureira;
      });
    }

    // Filtro por status
    if (statusFilter !== "todos") {
      lista = lista.filter((s) => s.status === statusFilter);
    }

    // Filtro por costureira
    if (costureiraFilter !== "todos") {
      lista = lista.filter((s) => s.costureira === costureiraFilter);
    }

    // Filtro por tipo de serviço
    if (tipoServicoFilter !== "todos") {
      lista = lista.filter((s) => s.tiposServico.includes(tipoServicoFilter));
    }

    // Filtro por período de prazo
    if (startDate) {
      const start = new Date(startDate + "T00:00:00");
      lista = lista.filter((s) => new Date(s.prazo) >= start);
    }
    if (endDate) {
      const end = new Date(endDate + "T23:59:59");
      lista = lista.filter((s) => new Date(s.prazo) <= end);
    }

    // Ordenação
    lista.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "prazo":
          comparison =
            new Date(a.prazo).getTime() - new Date(b.prazo).getTime();
          break;
        case "cliente":
          comparison = a.clienteNome.localeCompare(b.clienteNome);
          break;
        case "criado":
          comparison =
            new Date(a.criadoEm).getTime() - new Date(b.criadoEm).getTime();
          break;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return lista;
  }, [
    servicos,
    debouncedSearch,
    statusFilter,
    costureiraFilter,
    tipoServicoFilter,
    startDate,
    endDate,
    sortBy,
    sortOrder,
  ]);

  // Paginação com dados filtrados
  const totalItens = servicosFiltrados.length;
  const totalPaginas = Math.max(1, Math.ceil(totalItens / pageSize));
  // Ajusta a página automaticamente se exceder o total de páginas
  const currentPage = Math.min(page, totalPaginas);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItens);
  const servicosPaginados = useMemo(
    () => servicosFiltrados.slice(startIndex, endIndex),
    [servicosFiltrados, startIndex, endIndex]
  );

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <p
            className="text-muted-foreground"
            aria-live="polite"
            aria-busy="true"
          >
            Carregando serviços...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Serviços Cadastrados</CardTitle>
        <CardDescription>
          {servicos.length} serviço(s) no total
          {totalItens !== servicos.length && ` • ${totalItens} após filtros`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Barra de busca e filtros */}
        <div className="flex flex-col gap-3 mb-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-end">
            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <Label htmlFor="search">
                Buscar (cliente, serviço, costureira)
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Ex.: Maria, Barra, Ziper..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                  aria-label="Buscar serviços por cliente, tipo de serviço, costureira ou detalhes"
                />
              </div>
              {debouncedSearch.length >= 2 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {totalItens} resultado(s)
                </p>
              )}
            </div>

            <div className="w-full md:w-[180px] flex flex-col gap-2">
              <Label>Status</Label>
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="pendente">Pendente</SelectItem>
                  <SelectItem value="em-andamento">Em Andamento</SelectItem>
                  <SelectItem value="concluido">Concluído</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {costureirasUnicas.length > 0 && (
              <div className="w-full md:w-[180px] flex flex-col gap-2">
                <Label>Costureira</Label>
                <Select
                  value={costureiraFilter}
                  onValueChange={(v) => {
                    setCostureiraFilter(v);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Costureira" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todas</SelectItem>
                    {costureirasUnicas.map((costureira) => (
                      <SelectItem key={costureira} value={costureira}>
                        {costureira}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {tiposServicoUnicos.length > 0 && (
              <div className="w-full md:w-[180px] flex flex-col gap-2">
                <Label>Tipo de Serviço</Label>
                <Select
                  value={tipoServicoFilter}
                  onValueChange={(v) => {
                    setTipoServicoFilter(v);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    {tiposServicoUnicos.map((tipo) => (
                      <SelectItem key={tipo} value={tipo}>
                        {tipo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="startDate">Prazo desde</Label>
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
              <Label htmlFor="endDate">Prazo até</Label>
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
            <div className="flex flex-col gap-2">
              <Label>Ordenar por</Label>
              <Select
                value={sortBy}
                onValueChange={(v) => {
                  setSortBy(v as "prazo" | "cliente" | "criado");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Ordenar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="prazo">Prazo</SelectItem>
                  <SelectItem value="cliente">Cliente</SelectItem>
                  <SelectItem value="criado">Data de criação</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Ordem</Label>
              <Select
                value={sortOrder}
                onValueChange={(v) => {
                  setSortOrder(v as "asc" | "desc");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Ordem" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">Crescente</SelectItem>
                  <SelectItem value="desc">Decrescente</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="h-px bg-border my-4" role="separator" />

        {/* Empty state quando não há serviços cadastrados */}
        {!isLoading && servicos.length === 0 && debouncedSearch.length < 2 && (
          <div className="flex flex-col items-center justify-center py-12">
            <Clock
              className="h-12 w-12 text-muted-foreground mb-4"
              aria-hidden="true"
            />
            <p className="text-muted-foreground text-center" role="status">
              Nenhum serviço cadastrado ainda.
              <br />
              Adicione seu primeiro serviço acima.
            </p>
          </div>
        )}

        {/* Empty state quando busca não retorna resultados */}
        {!isLoading &&
          servicos.length > 0 &&
          totalItens === 0 &&
          (debouncedSearch.length >= 2 ||
            statusFilter !== "todos" ||
            costureiraFilter !== "todos" ||
            tipoServicoFilter !== "todos" ||
            startDate ||
            endDate) && (
            <div className="flex flex-col items-center justify-center py-12">
              <Search
                className="h-12 w-12 text-muted-foreground mb-4"
                aria-hidden="true"
              />
              <p className="text-muted-foreground text-center" role="status">
                Nenhum serviço encontrado com os filtros aplicados.
                <br />
                Tente ajustar os critérios de busca.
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
                  <SelectItem value="5">5</SelectItem>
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

        <div className="space-y-4">
          {servicosPaginados.map((servico) => (
            <div
              key={servico.id}
              className="p-4 border rounded-lg space-y-3 hover:bg-accent transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium">{servico.clienteNome}</h3>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {servico.tiposServico
                      .slice()
                      .sort((a, b) => a.localeCompare(b))
                      .map((tipo) => (
                        <Badge
                          key={tipo}
                          variant="secondary"
                          className="text-xs"
                        >
                          {tipo}
                        </Badge>
                      ))}
                  </div>
                  {servico.costureira && (
                    <p className="text-sm text-muted-foreground mt-2">
                      <span className="font-medium">Costureira:</span>{" "}
                      {servico.costureira}
                    </p>
                  )}
                  {servico.detalhesAdicionais && (
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                      {servico.detalhesAdicionais}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteClick(servico.id)}
                  className="cursor-pointer text-destructive hover:text-destructive hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/30 rounded-md transition-colors shrink-0"
                  aria-label={`Excluir serviço de ${servico.clienteNome}`}
                  title="Excluir serviço"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
                <Badge
                  variant={getPrazoVariant(servico.prazo, servico.status)}
                  className="w-fit"
                >
                  {getPrazoTexto(servico.prazo, servico.status)}
                </Badge>

                <Select
                  value={servico.status}
                  onValueChange={(value) =>
                    handleStatusChange(
                      servico.id,
                      value as ServicoDisplay["status"]
                    )
                  }
                >
                  <SelectTrigger
                    className={`w-full sm:w-[180px] ${getStatusTriggerClasses(
                      servico.status
                    )}`}
                    aria-label={`Alterar status do serviço de ${servico.clienteNome}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pendente">
                      <div
                        className={`flex items-center gap-2 ${getStatusOptionTextClasses(
                          "pendente"
                        )}`}
                      >
                        <Circle className="h-4 w-4" aria-hidden="true" />
                        Pendente
                      </div>
                    </SelectItem>
                    <SelectItem value="em-andamento">
                      <div
                        className={`flex items-center gap-2 ${getStatusOptionTextClasses(
                          "em-andamento"
                        )}`}
                      >
                        <Clock className="h-4 w-4" aria-hidden="true" />
                        Em Andamento
                      </div>
                    </SelectItem>
                    <SelectItem value="concluido">
                      <div
                        className={`flex items-center gap-2 ${getStatusOptionTextClasses(
                          "concluido"
                        )}`}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Concluído
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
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
              Tem certeza que deseja excluir este serviço?
              <br />
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setServicoToDelete(null)}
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
    </Card>
  );
}
