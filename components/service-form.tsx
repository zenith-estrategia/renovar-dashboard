"use client";

import type React from "react";
import { useState, useEffect } from "react";
import type { ClienteDisplay, Costureira } from "@/lib/types";
import { TIPOS_SERVICO } from "@/lib/types";
import { storage } from "@/lib/storage";
import { calcularPrazoDefault } from "@/lib/utils-date";
import { servicoSchema } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Search, Plus, User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ClientForm } from "./client-form";
import { toast } from "sonner";

interface ServiceFormProps {
  onSuccess: () => void;
}

export function ServiceForm({ onSuccess }: ServiceFormProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ClienteDisplay[]>([]);
  const [selectedCliente, setSelectedCliente] = useState<ClienteDisplay | null>(
    null
  );
  const [isSearching, setIsSearching] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [tiposServico, setTiposServico] = useState<string[]>([]);
  const [detalhesAdicionais, setDetalhesAdicionais] = useState("");
  const [costureira, setCostureira] = useState<string>("");
  const [costureiras, setCostureiras] = useState<Costureira[]>([]);
  const [prazo, setPrazo] = useState(calcularPrazoDefault());

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await storage.getCostureiras();
        if (!cancelled) {
          setCostureiras(data);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error loading costureiras:", error);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const searchClientes = async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      const results = await storage.searchClientes(searchQuery);
      setSearchResults(results);
      setIsSearching(false);
    };

    const timeoutId = setTimeout(searchClientes, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const toggleTipoServico = (tipo: string) => {
    setTiposServico((prev) =>
      prev.includes(tipo) ? prev.filter((t) => t !== tipo) : [...prev, tipo]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate with Zod
    const validation = servicoSchema.safeParse({
      clienteId: selectedCliente?.id || "",
      tiposServico,
      detalhesAdicionais: detalhesAdicionais || "",
      costureira: costureira || "",
      prazo: prazo || "",
    });

    if (!validation.success) {
      // Show first error to user
      const firstError = validation.error.errors[0];
      toast.error(firstError.message);
      return;
    }

    const result = await storage.addServico({
      clienteId: validation.data.clienteId,
      tiposServico: validation.data.tiposServico,
      detalhesAdicionais: validation.data.detalhesAdicionais || "",
      costureira: validation.data.costureira || undefined,
      prazo: validation.data.prazo,
    });

    if (result) {
      toast.success("Serviço adicionado com sucesso!");
      setSelectedCliente(null);
      setSearchQuery("");
      setTiposServico([]);
      setDetalhesAdicionais("");
      setCostureira("");
      setPrazo(calcularPrazoDefault());
      onSuccess();
    } else {
      toast.error("Erro ao adicionar serviço. Tente novamente.");
    }
  };

  const handleClientCreated = () => {
    setShowCreateDialog(false);
    if (searchQuery.trim()) {
      storage.searchClientes(searchQuery).then(setSearchResults);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Novo Serviço</CardTitle>
          <CardDescription>
            Busque o cliente e registre um novo serviço
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="busca-cliente">Buscar Cliente</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="busca-cliente"
                  placeholder="Digite nome ou celular..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {searchQuery.trim().length >= 2 && (
                <div className="mt-2 rounded-md border bg-background">
                  {isSearching ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      Buscando...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="max-h-48 overflow-y-auto">
                      {searchResults.map((cliente) => (
                        <button
                          key={cliente.id}
                          type="button"
                          onClick={() => {
                            setSelectedCliente(cliente);
                            setSearchQuery("");
                            setSearchResults([]);
                          }}
                          className="flex w-full items-center gap-3 border-b p-3 text-left transition-colors last:border-0 hover:bg-accent"
                        >
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div className="flex-1">
                            <p className="font-medium">
                              {cliente.nomeCompleto}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {cliente.celular}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4">
                      <p className="text-center text-sm text-muted-foreground">
                        Nenhum cliente encontrado
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2 w-full bg-transparent"
                        onClick={() => setShowCreateDialog(true)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Criar Novo Cliente
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {selectedCliente && (
                <div className="mt-2 flex items-center gap-3 rounded-md border bg-accent/50 p-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="font-medium">
                      {selectedCliente.nomeCompleto}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedCliente.celular}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCliente(null)}
                  >
                    Alterar
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label>Tipos de Serviço *</Label>
              <div className="grid grid-cols-2 gap-3">
                {TIPOS_SERVICO.map((tipo) => (
                  <div key={tipo} className="flex items-center space-x-2">
                    <Checkbox
                      id={`tipo-${tipo}`}
                      checked={tiposServico.includes(tipo)}
                      onCheckedChange={() => toggleTipoServico(tipo)}
                    />
                    <label
                      htmlFor={`tipo-${tipo}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {tipo}
                    </label>
                  </div>
                ))}
              </div>
              {tiposServico.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  Selecionado(s): {tiposServico.join(", ")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="detalhes">Detalhes Adicionais</Label>
              <Textarea
                id="detalhes"
                placeholder="Ex: Tecido delicado, cor específica, observações especiais..."
                value={detalhesAdicionais}
                onChange={(e) => setDetalhesAdicionais(e.target.value)}
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                Opcional - informações extras sobre o serviço
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="costureira">Costureira Responsável</Label>
              <Select value={costureira} onValueChange={setCostureira}>
                <SelectTrigger id="costureira">
                  <SelectValue placeholder="Selecione uma costureira (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  {costureiras.map((c) => (
                    <SelectItem key={c.id} value={c.name}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Opcional - atribua o serviço a uma costureira
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prazo">Prazo de Entrega</Label>
              <Input
                id="prazo"
                type="date"
                value={prazo}
                onChange={(e) => setPrazo(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                Prazo padrão: 1 semana a partir de hoje
              </p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={!selectedCliente || tiposServico.length === 0}
            >
              Adicionar Serviço
            </Button>
          </form>
        </CardContent>
      </Card>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Novo Cliente</DialogTitle>
            <DialogDescription>
              Cadastre um novo cliente para adicionar o serviço
            </DialogDescription>
          </DialogHeader>
          <ClientForm onSuccess={handleClientCreated} />
        </DialogContent>
      </Dialog>
    </>
  );
}
