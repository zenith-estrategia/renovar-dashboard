"use client";

import { useState } from "react";
import { CalendarView } from "@/components/calendar-view";

export default function CalendarioPage() {
  const [refresh] = useState(0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Calendário de Prazos
        </h1>
        <p className="text-muted-foreground mt-2">
          Acompanhe os prazos de entrega dos serviços
        </p>
      </div>

      <CalendarView refresh={refresh} />
    </div>
  );
}
