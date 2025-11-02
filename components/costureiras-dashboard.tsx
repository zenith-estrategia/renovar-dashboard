"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { storage } from "@/lib/storage";
import type { ServicoDisplay } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Package,
  GripVertical,
} from "lucide-react";
import { format, isPast, isToday, isTomorrow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CostureiraManager } from "./costureira-manager";
import { toast } from "sonner";
import { logError } from "@/lib/logger";

interface CostureiraStats {
  nome: string;
  total: number;
  pendentes: number;
  emAndamento: number;
  concluidos: number;
  atrasados: number;
  servicos: ServicoDisplay[];
}

export function CostureirasDashboard() {
  const [stats, setStats] = useState<CostureiraStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCostureira, setSelectedCostureira] = useState<string>("todas");
  const [draggedService, setDraggedService] = useState<ServicoDisplay | null>(
    null
  );
  const [dragOverCostureira, setDragOverCostureira] = useState<string | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const [costureirasData, servicos] = await Promise.all([
          storage.getCostureiras(),
          storage.getServicos(),
        ]);

        if (cancelled) return;

        // Agrupar serviços por costureira
        const costureiraMap = new Map<string, ServicoDisplay[]>();

        costureirasData.forEach((costureira) => {
          costureiraMap.set(costureira.name, []);
        });

        // Adicionar serviços sem costureira definida
        costureiraMap.set("Não atribuído", []);

        // Distribuir serviços
        servicos.forEach((servico) => {
          const costureira = servico.costureira || "Não atribuído";
          const servicosList = costureiraMap.get(costureira) || [];
          servicosList.push(servico);
          costureiraMap.set(costureira, servicosList);
        });

        // Calcular estatísticas
        const statsArray: CostureiraStats[] = [];
        costureiraMap.forEach((servicos, nome) => {
          const pendentes = servicos.filter(
            (s) => s.status === "pendente"
          ).length;
          const emAndamento = servicos.filter(
            (s) => s.status === "em-andamento"
          ).length;
          const concluidos = servicos.filter(
            (s) => s.status === "concluido"
          ).length;
          const atrasados = servicos.filter(
            (s) => s.status !== "concluido" && isPast(new Date(s.prazo))
          ).length;

          statsArray.push({
            nome,
            total: servicos.length,
            pendentes,
            emAndamento,
            concluidos,
            atrasados,
            servicos,
          });
        });

        // Ordenar por total de serviços
        statsArray.sort((a, b) => b.total - a.total);

        if (!cancelled) {
          setStats(statsArray);
          setLoading(false);
        }
      } catch (error) {
        if (!cancelled) {
          logError("Error loading data", error, {
            component: "CostureirasDashboard",
          });
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDragStart = (e: React.DragEvent, servico: ServicoDisplay) => {
    setDraggedService(servico);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggedService(null);
    setDragOverCostureira(null);
  };

  const handleDragOver = (e: React.DragEvent, costureiraNome: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverCostureira(costureiraNome);
  };

  const handleDragLeave = () => {
    setDragOverCostureira(null);
  };

  const handleDrop = async (e: React.DragEvent, novaCostureira: string) => {
    e.preventDefault();

    if (!draggedService) return;

    const costureiraNome =
      novaCostureira === "Não atribuído" ? undefined : novaCostureira;

    // Don't update if dropping on the same costureira
    if (
      draggedService.costureira === costureiraNome ||
      (!draggedService.costureira && novaCostureira === "Não atribuído")
    ) {
      setDraggedService(null);
      setDragOverCostureira(null);
      return;
    }

    // Optimistically update UI
    const previousStats = [...stats];

    // Update stats optimistically
    const updatedStats = stats.map((stat) => {
      // Remove from old costureira
      if (stat.nome === (draggedService.costureira || "Não atribuído")) {
        return {
          ...stat,
          servicos: stat.servicos.filter((s) => s.id !== draggedService.id),
          total: stat.total - 1,
          pendentes:
            draggedService.status === "pendente"
              ? stat.pendentes - 1
              : stat.pendentes,
          emAndamento:
            draggedService.status === "em-andamento"
              ? stat.emAndamento - 1
              : stat.emAndamento,
          concluidos:
            draggedService.status === "concluido"
              ? stat.concluidos - 1
              : stat.concluidos,
          atrasados:
            draggedService.status !== "concluido" &&
            isPast(new Date(draggedService.prazo))
              ? stat.atrasados - 1
              : stat.atrasados,
        };
      }
      // Add to new costureira
      if (stat.nome === novaCostureira) {
        const updatedService = {
          ...draggedService,
          costureira: costureiraNome,
        };
        return {
          ...stat,
          servicos: [...stat.servicos, updatedService],
          total: stat.total + 1,
          pendentes:
            draggedService.status === "pendente"
              ? stat.pendentes + 1
              : stat.pendentes,
          emAndamento:
            draggedService.status === "em-andamento"
              ? stat.emAndamento + 1
              : stat.emAndamento,
          concluidos:
            draggedService.status === "concluido"
              ? stat.concluidos + 1
              : stat.concluidos,
          atrasados:
            draggedService.status !== "concluido" &&
            isPast(new Date(draggedService.prazo))
              ? stat.atrasados + 1
              : stat.atrasados,
        };
      }
      return stat;
    });

    setStats(updatedStats);
    setDraggedService(null);
    setDragOverCostureira(null);

    // Update service in database
    try {
      await storage.updateServico(draggedService.id, {
        costureira: costureiraNome,
      });
      toast.success(`Serviço movido para ${novaCostureira}`);
    } catch {
      // Rollback on error
      setStats(previousStats);
      toast.error("Não foi possível reatribuir o serviço");
    }
  };

  const getStatusBadge = (status: ServicoDisplay["status"]) => {
    const variants = {
      pendente: {
        label: "Pendente",
        variant: "secondary" as const,
        icon: Clock,
      },
      "em-andamento": {
        label: "Em Andamento",
        variant: "default" as const,
        icon: Package,
      },
      concluido: {
        label: "Concluído",
        variant: "outline" as const,
        icon: CheckCircle2,
      },
    };
    const config = variants[status];
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const getPrazoInfo = (prazo: string, status: ServicoDisplay["status"]) => {
    if (status === "concluido") return null;

    const prazoDate = new Date(prazo);
    const isOverdue = isPast(prazoDate);

    if (isOverdue) {
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertCircle className="h-3 w-3" />
          Atrasado
        </Badge>
      );
    }

    if (isToday(prazoDate)) {
      return (
        <Badge variant="default" className="gap-1 bg-orange-500">
          <Clock className="h-3 w-3" />
          Hoje
        </Badge>
      );
    }

    if (isTomorrow(prazoDate)) {
      return (
        <Badge variant="default" className="gap-1 bg-yellow-500">
          <Clock className="h-3 w-3" />
          Amanhã
        </Badge>
      );
    }

    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando demandas...</p>
        </div>
      </div>
    );
  }

  const filteredStats =
    selectedCostureira === "todas"
      ? stats
      : stats.filter((s) => s.nome === selectedCostureira);

  const totalGeral = stats.reduce((acc, s) => acc + s.total, 0);
  const pendentesGeral = stats.reduce((acc, s) => acc + s.pendentes, 0);
  const atrasadosGeral = stats.reduce((acc, s) => acc + s.atrasados, 0);

  return (
    <div className="space-y-6">
      <CostureiraManager />

      {/* Resumo Geral */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total de Serviços
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalGeral}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {pendentesGeral}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Atrasados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {atrasadosGeral}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs por Costureira */}
      <Tabs value={selectedCostureira} onValueChange={setSelectedCostureira}>
        <TabsList className="w-full justify-start overflow-x-auto flex-wrap h-auto">
          <TabsTrigger value="todas">Todas</TabsTrigger>
          {stats.map((stat) => (
            <TabsTrigger key={stat.nome} value={stat.nome} className="gap-2">
              {stat.nome}
              {stat.atrasados > 0 && (
                <Badge variant="destructive" className="h-5 px-1.5 text-xs">
                  {stat.atrasados}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCostureira} className="mt-6 space-y-4">
          {filteredStats.map((stat) => (
            <Card
              key={stat.nome}
              className={`transition-all ${
                dragOverCostureira === stat.nome
                  ? "ring-2 ring-primary ring-offset-2 bg-accent/50"
                  : ""
              }`}
              onDragOver={(e) => handleDragOver(e, stat.nome)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, stat.nome)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{stat.nome}</CardTitle>
                    <CardDescription className="mt-1">
                      {stat.total} {stat.total === 1 ? "serviço" : "serviços"} •{" "}
                      {stat.pendentes} pendente
                      {stat.pendentes !== 1 ? "s" : ""} • {stat.emAndamento} em
                      andamento • {stat.concluidos} concluído
                      {stat.concluidos !== 1 ? "s" : ""}
                    </CardDescription>
                  </div>
                  {stat.atrasados > 0 && (
                    <Badge variant="destructive" className="gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {stat.atrasados} atrasado{stat.atrasados !== 1 ? "s" : ""}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {stat.servicos.length === 0 ? (
                  <div
                    className={`text-sm text-muted-foreground text-center py-8 rounded-lg border-2 border-dashed transition-colors ${
                      dragOverCostureira === stat.nome
                        ? "border-primary bg-primary/5"
                        : "border-muted"
                    }`}
                  >
                    {dragOverCostureira === stat.nome
                      ? "Solte aqui para atribuir"
                      : "Nenhum serviço atribuído"}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {stat.servicos.map((servico) => (
                      <div
                        key={servico.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, servico)}
                        onDragEnd={handleDragEnd}
                        className={`border rounded-lg p-4 transition-all cursor-move space-y-2 ${
                          draggedService?.id === servico.id
                            ? "opacity-50 scale-95"
                            : "hover:bg-muted/50 hover:shadow-md"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <GripVertical className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div className="flex items-start justify-between gap-2 flex-1 min-w-0">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium">
                                {servico.clienteNome}
                              </p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {servico.tiposServico.map((tipo) => (
                                  <Badge
                                    key={tipo}
                                    variant="outline"
                                    className="text-xs"
                                  >
                                    {tipo}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div className="flex flex-col gap-1 items-end">
                              {getStatusBadge(servico.status)}
                              {getPrazoInfo(servico.prazo, servico.status)}
                            </div>
                          </div>
                        </div>
                        {servico.detalhesAdicionais && (
                          <p className="text-sm text-muted-foreground ml-8">
                            {servico.detalhesAdicionais}
                          </p>
                        )}
                        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t ml-8">
                          <span>
                            Prazo:{" "}
                            {format(new Date(servico.prazo), "dd/MM/yyyy", {
                              locale: ptBR,
                            })}
                          </span>
                          <span>
                            Criado:{" "}
                            {format(new Date(servico.criadoEm), "dd/MM/yyyy", {
                              locale: ptBR,
                            })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
