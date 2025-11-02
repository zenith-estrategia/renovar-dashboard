import { RelatoriosDashboard } from "@/components/relatorios-dashboard";

export default function RelatoriosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
        <p className="text-muted-foreground mt-2">
          Acompanhe as métricas e indicadores do ateliê
        </p>
      </div>
      <RelatoriosDashboard />
    </div>
  );
}
