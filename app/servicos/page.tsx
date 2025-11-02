"use client";

import { useState } from "react";
import { ServiceForm } from "@/components/service-form";
import { ServiceList } from "@/components/service-list";

export default function ServicosPage() {
  const [refresh, setRefresh] = useState(0);

  const handleSuccess = () => {
    setRefresh((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Serviços</h1>
        <p className="text-muted-foreground mt-2">
          Registre e acompanhe os serviços do ateliê
        </p>
      </div>

      <ServiceForm onSuccess={handleSuccess} />
      <ServiceList refresh={refresh} />
    </div>
  );
}
