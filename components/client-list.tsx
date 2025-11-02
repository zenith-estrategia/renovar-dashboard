"use client";

import { useState, useEffect } from "react";
import type { ClienteDisplay } from "@/lib/types";
import { storage } from "@/lib/storage";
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
import { toast } from "sonner";

interface ClientListProps {
  refresh: number;
}

export function ClientList({ refresh }: ClientListProps) {
  const [clientes, setClientes] = useState<ClienteDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadClientes = async () => {
      setIsLoading(true);
      const data = await storage.getClientes();
      setClientes(data);
      setIsLoading(false);
    };
    loadClientes();
  }, [refresh]);

  const handleDelete = async (id: string, nome: string) => {
    if (
      confirm(
        `Tem certeza que deseja excluir ${nome}? Todos os serviços deste cliente também serão removidos.`
      )
    ) {
      // Optimistically remove from UI
      const previousClientes = [...clientes];
      setClientes(clientes.filter((c) => c.id !== id));

      const success = await storage.deleteCliente(id);
      if (success) {
        toast.success(`${nome} foi removido com sucesso.`);
      } else {
        // Rollback on error
        setClientes(previousClientes);
        toast.error("Não foi possível excluir o cliente. Tente novamente.");
      }
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Carregando clientes...</p>
        </CardContent>
      </Card>
    );
  }

  if (clientes.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <User className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground text-center">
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
                onClick={() => handleDelete(cliente.id, cliente.nomeCompleto)}
                className="ml-2 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
