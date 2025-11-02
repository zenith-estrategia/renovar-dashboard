"use client";

import { useState } from "react";
import { ClientForm } from "@/components/client-form";
import { ClientList } from "@/components/client-list";

export default function ClientesPage() {
  const [refresh, setRefresh] = useState(0);

  const handleSuccess = () => {
    setRefresh((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
        <p className="text-muted-foreground mt-2">
          Gerencie seus clientes cadastrados
        </p>
      </div>

      <ClientForm onSuccess={handleSuccess} />
      <ClientList refresh={refresh} />
    </div>
  );
}
