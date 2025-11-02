"use client";

import { useState, useEffect } from "react";
import { formatarCelular } from "@/lib/utils-date";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, User } from "lucide-react";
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
import { useClientes, useDeleteCliente } from "@/lib/hooks/use-storage";
import { toast } from "sonner";

interface ClientListProps {
  refresh: number;
}

export function ClientList({ refresh }: ClientListProps) {
  const { data: clientes = [], isLoading, refetch } = useClientes();
  const deleteCliente = useDeleteCliente();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clienteToDelete, setClienteToDelete] = useState<{
    id: string;
    nome: string;
  } | null>(null);

  // Refetch quando o refresh mudar
  useEffect(() => {
    if (refresh > 0) {
      refetch();
    }
  }, [refresh, refetch]);

  const handleDeleteClick = (id: string, nome: string) => {
    setClienteToDelete({ id, nome });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!clienteToDelete) return;

    try {
      await deleteCliente.mutateAsync(clienteToDelete.id);
      toast.success(`${clienteToDelete.nome} foi removido com sucesso.`);
      setDeleteDialogOpen(false);
      setClienteToDelete(null);
    } catch (error) {
      // Erro já é tratado pelo hook
    }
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
            Carregando clientes...
          </p>
        </CardContent>
      </Card>
    );
  }

  if (clientes.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <User
            className="h-12 w-12 text-muted-foreground mb-4"
            aria-hidden="true"
          />
          <p className="text-muted-foreground text-center" role="status">
            Nenhum cliente cadastrado ainda.
            <br />
            Adicione seu primeiro cliente acima.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clientes Cadastrados</CardTitle>
        <CardDescription>{clientes.length} cliente(s) no total</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {clientes.map((cliente) => (
            <div
              key={cliente.id}
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
            >
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{cliente.nomeCompleto}</h3>
                <p className="text-sm text-muted-foreground">
                  {formatarCelular(cliente.celular)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDeleteClick(cliente.id, cliente.nomeCompleto)}
                className="ml-2 text-destructive hover:text-destructive"
                aria-label={`Excluir cliente ${cliente.nomeCompleto}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              {clienteToDelete && (
                <>
                  Tem certeza que deseja excluir <strong>{clienteToDelete.nome}</strong>? Todos os serviços deste cliente também serão removidos. Esta ação não pode ser desfeita.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setClienteToDelete(null)}>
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
