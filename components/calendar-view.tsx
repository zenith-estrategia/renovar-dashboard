"use client";

import { useState, useEffect } from "react";
import type { ServicoDisplay } from "@/lib/types";
import { storage } from "@/lib/storage";
import { formatarData, diasRestantes } from "@/lib/utils-date";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

interface CalendarViewProps {
  refresh: number;
}

const getDaysInMonth = (year: number, month: number) => {
  return new Date(year, month + 1, 0).getDate();
};

const getFirstDayOfMonth = (year: number, month: number) => {
  return new Date(year, month, 1).getDay();
};

const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function CalendarView({ refresh }: CalendarViewProps) {
  const [servicosAtivos, setServicosAtivos] = useState<ServicoDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedDayServices, setSelectedDayServices] = useState<
    ServicoDisplay[]
  >([]);

  useEffect(() => {
    const loadServicos = async () => {
      setIsLoading(true);
      const servicos = await storage.getServicos();

      const ativos = servicos
        .filter((s) => s.status !== "concluido")
        .sort(
          (a, b) => new Date(a.prazo).getTime() - new Date(b.prazo).getTime()
        );

      setServicosAtivos(ativos);
      setIsLoading(false);
    };
    loadServicos();
  }, [refresh]);

  const getServicesForDay = (day: number, month: number, year: number) => {
    return servicosAtivos.filter((servico) => {
      const prazoDate = new Date(servico.prazo);
      return (
        prazoDate.getDate() === day &&
        prazoDate.getMonth() === month &&
        prazoDate.getFullYear() === year
      );
    });
  };

  const goToPreviousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  const goToNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleDayClick = (day: number) => {
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    );
    setSelectedDate(date);
    const services = getServicesForDay(
      day,
      currentDate.getMonth(),
      currentDate.getFullYear()
    );
    setSelectedDayServices(services);
  };

  const getPrazoVariant = (prazo: string) => {
    const dias = diasRestantes(prazo);
    if (dias < 0) return "destructive";
    if (dias <= 2) return "secondary";
    return "outline";
  };

  const getPrazoTexto = (prazo: string) => {
    const dias = diasRestantes(prazo);
    if (dias < 0) return `Atrasado ${Math.abs(dias)} dia(s)`;
    if (dias === 0) return "Vence hoje";
    if (dias === 1) return "Vence amanhã";
    return `${dias} dias restantes`;
  };

  const renderCalendarGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const today = new Date();
    const isCurrentMonth =
      today.getMonth() === month && today.getFullYear() === year;

    const days = [];

    // Dias vazios antes do primeiro dia do mês
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="aspect-square p-1 md:p-2">
          <div className="h-full rounded-lg" />
        </div>
      );
    }

    // Dias do mês
    for (let day = 1; day <= daysInMonth; day++) {
      const services = getServicesForDay(day, month, year);
      const isToday = isCurrentMonth && today.getDate() === day;
      const hasServices = services.length > 0;
      const hasOverdue = services.some((s) => diasRestantes(s.prazo) < 0);
      const hasUrgent = services.some((s) => {
        const dias = diasRestantes(s.prazo);
        return dias >= 0 && dias <= 2;
      });

      days.push(
        <button
          key={day}
          onClick={() => hasServices && handleDayClick(day)}
          className={`aspect-square p-1 md:p-2 ${
            hasServices ? "cursor-pointer hover:bg-accent" : "cursor-default"
          } rounded-lg transition-colors`}
        >
          <div
            className={`h-full rounded-lg border-2 p-1 md:p-2 flex flex-col ${
              isToday ? "border-primary bg-primary/10" : "border-border"
            } ${hasOverdue ? "bg-destructive/10 border-destructive" : ""} ${
              hasUrgent && !hasOverdue
                ? "bg-orange-50 dark:bg-orange-950/20 border-orange-500"
                : ""
            }`}
          >
            <span
              className={`text-xs md:text-sm font-medium ${
                isToday ? "text-primary" : ""
              }`}
            >
              {day}
            </span>
            {hasServices && (
              <div className="flex-1 flex items-center justify-center mt-1">
                <div className="flex flex-col items-center gap-0.5">
                  <div
                    className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${
                      hasOverdue
                        ? "bg-destructive"
                        : hasUrgent
                        ? "bg-orange-500"
                        : "bg-primary"
                    }`}
                  />
                  <span className="text-[10px] md:text-xs font-medium">
                    {services.length}
                  </span>
                </div>
              </div>
            )}
          </div>
        </button>
      );
    }

    return days;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Carregando calendário...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle>
                {MESES[currentDate.getMonth()]} {currentDate.getFullYear()}
              </CardTitle>
              <CardDescription>
                {servicosAtivos.length} serviço(s) ativo(s)
              </CardDescription>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                onClick={goToPreviousMonth}
                aria-label="Mês anterior"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={goToToday}
                className="hidden md:flex bg-transparent"
                aria-label="Ir para hoje"
              >
                Hoje
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={goToNextMonth}
                aria-label="Próximo mês"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/* Cabeçalho dos dias da semana */}
            <div className="grid grid-cols-7 gap-1 md:gap-2">
              {DIAS_SEMANA.map((dia) => (
                <div
                  key={dia}
                  className="text-center text-xs md:text-sm font-medium text-muted-foreground py-2"
                >
                  {dia}
                </div>
              ))}
            </div>
            {/* Grid de dias */}
            <div className="grid grid-cols-7 gap-1 md:gap-2">
              {renderCalendarGrid()}
            </div>
          </div>

          {/* Legenda */}
          <div className="mt-4 pt-4 border-t flex flex-wrap gap-3 text-xs md:text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-destructive" />
              <span className="text-muted-foreground">Atrasado</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500" />
              <span className="text-muted-foreground">Urgente</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-muted-foreground">Normal</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={selectedDate !== null}
        onOpenChange={(open) => !open && setSelectedDate(null)}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Serviços -{" "}
              {selectedDate &&
                formatarData(selectedDate.toISOString().split("T")[0])}
            </DialogTitle>
            <DialogDescription>
              {selectedDayServices.length} serviço(s) neste dia
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            {selectedDayServices.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground text-center">
                  Nenhum serviço neste dia.
                </p>
              </div>
            ) : (
              selectedDayServices.map((servico) => (
                <div
                  key={servico.id}
                  className={`p-4 border rounded-lg ${
                    diasRestantes(servico.prazo) < 0
                      ? "border-destructive bg-destructive/5"
                      : diasRestantes(servico.prazo) <= 2
                      ? "border-orange-500 bg-orange-50 dark:bg-orange-950/20"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-lg">
                        {servico.clienteNome}
                      </h3>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {servico.tiposServico.map((tipo) => (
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
                        <p className="text-sm text-muted-foreground mt-2">
                          {servico.detalhesAdicionais}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm mt-3 pt-3 border-t">
                    <Badge variant={getPrazoVariant(servico.prazo)}>
                      {getPrazoTexto(servico.prazo)}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      {servico.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
