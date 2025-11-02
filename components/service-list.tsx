"use client";

import { useState, useEffect } from "react";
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
import { Trash2, Clock, CheckCircle2, Circle } from "lucide-react";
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
    } catch (error) {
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
    } catch (error) {
      // Erro já é tratado pelo hook
    }
  };

  const getStatusIcon = (status: ServicoDisplay["status"]) => {
    switch (status) {
      case "concluido":
        return <CheckCircle2 className="h-4 w-4" aria-hidden="true" />;
      case "em-andamento":
        return <Clock className="h-4 w-4" aria-hidden="true" />;
      default:
        return <Circle className="h-4 w-4" aria-hidden="true" />;
    }
  };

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

  if (servicos.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Clock
            className="h-12 w-12 text-muted-foreground mb-4"
            aria-hidden="true"
          />
          <p className="text-muted-foreground text-center" role="status">
            Nenhum serviço cadastrado ainda.
            <br />
            Adicione seu primeiro serviço acima.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Serviços Cadastrados</CardTitle>
        <CardDescription>{servicos.length} serviço(s) no total</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {servicos.map((servico) => (
            <div
              key={servico.id}
              className="p-4 border rounded-lg space-y-3 hover:bg-accent transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium">{servico.clienteNome}</h3>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {servico.tiposServico.map((tipo) => (
                      <Badge key={tipo} variant="secondary" className="text-xs">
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
                  className="text-destructive hover:text-destructive shrink-0"
                  aria-label={`Excluir serviço de ${servico.clienteNome}`}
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
                    className="w-full sm:w-[180px]"
                    aria-label={`Alterar status do serviço de ${servico.clienteNome}`}
                  >
                    <div className="flex items-center gap-2">
                      {getStatusIcon(servico.status)}
                      <SelectValue />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pendente">
                      <div className="flex items-center gap-2">
                        <Circle className="h-4 w-4" aria-hidden="true" />
                        Pendente
                      </div>
                    </SelectItem>
                    <SelectItem value="em-andamento">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" aria-hidden="true" />
                        Em Andamento
                      </div>
                    </SelectItem>
                    <SelectItem value="concluido">
                      <div className="flex items-center gap-2">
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
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este serviço? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setServicoToDelete(null)}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
