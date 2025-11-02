import { CostureirasDashboard } from "@/components/costureiras-dashboard";

export default function CostureirasPage() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-balance">
          Demandas por Costureira
        </h1>
        <p className="text-muted-foreground mt-1">
          Visualize e gerencie os serviços de cada costureira
        </p>
      </div>
      <CostureirasDashboard />
    </div>
  );
}
