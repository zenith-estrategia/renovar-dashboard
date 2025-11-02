"use client";

import { useEffect, useState } from "react";
import { storage } from "@/lib/storage";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Users,
  Scissors,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Package,
} from "lucide-react";
import {
  startOfMonth,
  endOfMonth,
  isPast,
  subMonths,
  isWithinInterval,
} from "date-fns";
import { Badge } from "@/components/ui/badge";

interface MetricasGerais {
  totalClientes: number;
  totalServicos: number;
  servicosPendentes: number;
  servicosEmAndamento: number;
  servicosConcluidos: number;
  servicosAtrasados: number;
  servicosEsteMes: number;
  servicosMesPassado: number;
  clientesNovosEsteMes: number;
}

interface ServicoPorTipo {
  tipo: string;
  quantidade: number;
}

interface ServicoPorCostureira {
  nome: string;
  total: number;
  pendentes: number;
  concluidos: number;
}

export function RelatoriosDashboard() {
  const [metricas, setMetricas] = useState<MetricasGerais | null>(null);
  const [servicosPorTipo, setServicosPorTipo] = useState<ServicoPorTipo[]>([]);
  const [servicosPorCostureira, setServicosPorCostureira] = useState<
    ServicoPorCostureira[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    const [clientes, servicos, costureiras] = await Promise.all([
      storage.getClientes(),
      storage.getServicos(),
      storage.getCostureiras(),
    ]);

    // Calcular métricas gerais
    const now = new Date();
    const inicioMesAtual = startOfMonth(now);
    const fimMesAtual = endOfMonth(now);
    const inicioMesPassado = startOfMonth(subMonths(now, 1));
    const fimMesPassado = endOfMonth(subMonths(now, 1));

    const servicosEsteMes = servicos.filter((s) =>
      isWithinInterval(new Date(s.criadoEm), {
        start: inicioMesAtual,
        end: fimMesAtual,
      })
    ).length;

    const servicosMesPassado = servicos.filter((s) =>
      isWithinInterval(new Date(s.criadoEm), {
        start: inicioMesPassado,
        end: fimMesPassado,
      })
    ).length;

    const clientesNovosEsteMes = clientes.filter((c) =>
      isWithinInterval(new Date(c.criadoEm), {
        start: inicioMesAtual,
        end: fimMesAtual,
      })
    ).length;

    const metricasGerais: MetricasGerais = {
      totalClientes: clientes.length,
      totalServicos: servicos.length,
      servicosPendentes: servicos.filter((s) => s.status === "pendente").length,
      servicosEmAndamento: servicos.filter((s) => s.status === "em-andamento")
        .length,
      servicosConcluidos: servicos.filter((s) => s.status === "concluido")
        .length,
      servicosAtrasados: servicos.filter(
        (s) => s.status !== "concluido" && isPast(new Date(s.prazo))
      ).length,
      servicosEsteMes,
      servicosMesPassado,
      clientesNovosEsteMes,
    };

    // Calcular serviços por tipo
    const tiposMap = new Map<string, number>();
    servicos.forEach((servico) => {
      servico.tiposServico.forEach((tipo) => {
        tiposMap.set(tipo, (tiposMap.get(tipo) || 0) + 1);
      });
    });
    const servicosPorTipoArray = Array.from(tiposMap.entries())
      .map(([tipo, quantidade]) => ({ tipo, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade);

    // Calcular serviços por costureira
    const costureiraMap = new Map<
      string,
      { total: number; pendentes: number; concluidos: number }
    >();

    costureiras.forEach((c) => {
      costureiraMap.set(c.name, { total: 0, pendentes: 0, concluidos: 0 });
    });
    costureiraMap.set("Não atribuído", {
      total: 0,
      pendentes: 0,
      concluidos: 0,
    });

    servicos.forEach((servico) => {
      const nome = servico.costureira || "Não atribuído";
      const stats = costureiraMap.get(nome) || {
        total: 0,
        pendentes: 0,
        concluidos: 0,
      };
      stats.total++;
      if (servico.status === "pendente") stats.pendentes++;
      if (servico.status === "concluido") stats.concluidos++;
      costureiraMap.set(nome, stats);
    });

    const servicosPorCostureiraArray = Array.from(costureiraMap.entries())
      .map(([nome, stats]) => ({ nome, ...stats }))
      .sort((a, b) => b.total - a.total);

    setMetricas(metricasGerais);
    setServicosPorTipo(servicosPorTipoArray);
    setServicosPorCostureira(servicosPorCostureiraArray);
    setLoading(false);
  };

  if (loading || !metricas) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando relatórios...</p>
        </div>
      </div>
    );
  }

  const crescimentoMensal =
    metricas.servicosMesPassado > 0
      ? ((metricas.servicosEsteMes - metricas.servicosMesPassado) /
          metricas.servicosMesPassado) *
        100
      : 0;

  const taxaConclusao =
    metricas.totalServicos > 0
      ? (metricas.servicosConcluidos / metricas.totalServicos) * 100
      : 0;

  return (
    <div className="space-y-6">
      {/* Métricas Principais */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Clientes
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas.totalClientes}</div>
            <p className="text-xs text-muted-foreground mt-1">
              +{metricas.clientesNovosEsteMes} este mês
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Serviços
            </CardTitle>
            <Scissors className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas.totalServicos}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {metricas.servicosEsteMes} este mês
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Taxa de Conclusão
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {taxaConclusao.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {metricas.servicosConcluidos} concluídos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Serviços Atrasados
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {metricas.servicosAtrasados}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Requerem atenção
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Status dos Serviços */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {metricas.servicosPendentes}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Aguardando início
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Em Andamento</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {metricas.servicosEmAndamento}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Sendo executados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Concluídos</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {metricas.servicosConcluidos}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Finalizados</p>
          </CardContent>
        </Card>
      </div>

      {/* Crescimento Mensal */}
      <Card>
        <CardHeader>
          <CardTitle>Crescimento Mensal</CardTitle>
          <CardDescription>Comparação com o mês anterior</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <TrendingUp
                  className={`h-5 w-5 ${
                    crescimentoMensal >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                />
                <span
                  className={`text-3xl font-bold ${
                    crescimentoMensal >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {crescimentoMensal >= 0 ? "+" : ""}
                  {crescimentoMensal.toFixed(1)}%
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {metricas.servicosEsteMes} serviços este mês vs{" "}
                {metricas.servicosMesPassado} no mês anterior
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Serviços por Tipo */}
      <Card>
        <CardHeader>
          <CardTitle>Serviços por Tipo</CardTitle>
          <CardDescription>
            Distribuição dos tipos de serviço mais solicitados
          </CardDescription>
        </CardHeader>
        <CardContent>
          {servicosPorTipo.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhum serviço registrado
            </p>
          ) : (
            <div className="space-y-3">
              {servicosPorTipo.map((item) => {
                const porcentagem =
                  (item.quantidade / metricas.totalServicos) * 100;
                return (
                  <div key={item.tipo} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{item.tipo}</span>
                      <span className="text-muted-foreground">
                        {item.quantidade} ({porcentagem.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${porcentagem}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance por Costureira */}
      <Card>
        <CardHeader>
          <CardTitle>Performance por Costureira</CardTitle>
          <CardDescription>
            Distribuição e status dos serviços por costureira
          </CardDescription>
        </CardHeader>
        <CardContent>
          {servicosPorCostureira.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhuma costureira cadastrada
            </p>
          ) : (
            <div className="space-y-4">
              {servicosPorCostureira.map((item) => (
                <div
                  key={item.nome}
                  className="border rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{item.nome}</span>
                    <Badge variant="outline">{item.total} serviços</Badge>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-orange-600" />
                      <span className="text-muted-foreground">
                        {item.pendentes} pendentes
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                      <span className="text-muted-foreground">
                        {item.concluidos} concluídos
                      </span>
                    </div>
                  </div>
                  {item.total > 0 && (
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-600 transition-all"
                        style={{
                          width: `${(item.concluidos / item.total) * 100}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
