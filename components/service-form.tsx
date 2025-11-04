"use client";

import type React from "react";
import { useState } from "react";
import type { ClienteDisplay } from "@/lib/types";
import { TIPOS_SERVICO } from "@/lib/types";
import { calcularPrazoDefault, formatarCelular } from "@/lib/utils-date";
import { servicoSchema } from "@/lib/schemas";
import {
  useCostureiras,
  useSearchClientes,
  useAddServico,
} from "@/lib/hooks/use-storage";
import { useDebounce } from "@/lib/hooks/use-debounce";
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
  const [selectedCliente, setSelectedCliente] = useState<ClienteDisplay | null>(
    null
  );
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [tiposServico, setTiposServico] = useState<string[]>([]);
  const [detalhesAdicionais, setDetalhesAdicionais] = useState("");
  const [costureira, setCostureira] = useState<string>("");
  const [prazo, setPrazo] = useState(calcularPrazoDefault());
  const addServico = useAddServico();

  // Debounce da busca para evitar queries excessivas
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Hooks do React Query
  const { data: costureiras = [] } = useCostureiras();
  const { data: searchResults = [], isLoading: isSearching } =
    useSearchClientes(
      debouncedSearchQuery.trim().length >= 2 ? debouncedSearchQuery.trim() : ""
    );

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

    try {
      await addServico.mutateAsync({
        clienteId: validation.data.clienteId,
        tiposServico: validation.data.tiposServico,
        detalhesAdicionais: validation.data.detalhesAdicionais || "",
        costureira: validation.data.costureira || undefined,
        prazo: validation.data.prazo,
      });

      setSelectedCliente(null);
      setSearchQuery("");
      setTiposServico([]);
      setDetalhesAdicionais("");
      setCostureira("");
      setPrazo(calcularPrazoDefault());
      onSuccess();
    } catch (error) {
      // Erro já é tratado pelo hook
    }
  };

  const handleClientCreated = () => {
    setShowCreateDialog(false);
    // A busca será atualizada automaticamente pelo React Query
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
                <Search
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="busca-cliente"
                  type="search"
                  placeholder="Digite nome ou celular..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  aria-describedby="busca-cliente-hint"
                  aria-expanded={debouncedSearchQuery.trim().length >= 2}
                  aria-controls={
                    debouncedSearchQuery.trim().length >= 2
                      ? "busca-resultados"
                      : undefined
                  }
                />
                <p id="busca-cliente-hint" className="sr-only">
                  Digite pelo menos 2 caracteres para buscar clientes
                </p>
              </div>

              {debouncedSearchQuery.trim().length >= 2 && (
                <div
                  id="busca-resultados"
                  className="mt-2 rounded-md border bg-background"
                  role="listbox"
                  aria-label="Resultados da busca de clientes"
                >
                  {isSearching ? (
                    <div
                      className="p-4 text-center text-sm text-muted-foreground"
                      aria-live="polite"
                      aria-busy="true"
                    >
                      Buscando...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="max-h-48 overflow-y-auto">
                      {searchResults.map((cliente) => (
                        <button
                          key={cliente.id}
                          type="button"
                          role="option"
                          aria-label={`Selecionar cliente ${cliente.nomeCompleto}, telefone ${formatarCelular(cliente.celular)}`}
                          onClick={() => {
                            setSelectedCliente(cliente);
                            setSearchQuery("");
                          }}
                          className="flex w-full items-center gap-3 border-b p-3 text-left transition-colors last:border-0 hover:bg-accent"
                        >
                          <User
                            className="h-4 w-4 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <div className="flex-1">
                            <p className="font-medium">
                              {cliente.nomeCompleto}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {formatarCelular(cliente.celular)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4">
                      <p
                        className="text-center text-sm text-muted-foreground"
                        role="status"
                      >
                        Nenhum cliente encontrado
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2 w-full bg-transparent"
                        onClick={() => setShowCreateDialog(true)}
                      >
                        <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                        Criar Novo Cliente
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {selectedCliente && (
                <div
                  className="mt-2 flex items-center gap-3 rounded-md border bg-accent/50 p-3"
                  role="status"
                  aria-live="polite"
                >
                  <User
                    className="h-4 w-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div className="flex-1">
                    <p className="font-medium">
                      {selectedCliente.nomeCompleto}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatarCelular(selectedCliente.celular)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCliente(null)}
                    aria-label="Alterar cliente selecionado"
                  >
                    Alterar
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label>Tipos de Serviço *</Label>
              <div className="grid grid-cols-2 gap-3">
                {TIPOS_SERVICO.slice().sort((a, b) => a.localeCompare(b)).map((tipo) => (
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
                aria-describedby="detalhes-hint"
              />
              <p id="detalhes-hint" className="text-xs text-muted-foreground">
                Opcional - informações extras sobre o serviço
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="costureira">Costureira Responsável</Label>
              <Select
                value={costureira}
                onValueChange={setCostureira}
                disabled={costureiras.length === 0}
              >
                <SelectTrigger id="costureira">
                  <SelectValue
                    placeholder={
                      costureiras.length === 0
                        ? "Nenhuma costureira cadastrada"
                        : "Selecione uma costureira (opcional)"
                    }
                  />
                </SelectTrigger>
                {costureiras.length > 0 && (
                  <SelectContent>
                    {costureiras.map((c) => (
                      <SelectItem key={c.id} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                )}
              </Select>
              {costureiras.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Cadastre uma costureira para poder atribuir serviços.
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Opcional - atribua o serviço a uma costureira
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="prazo">Prazo de Entrega</Label>
              <Input
                id="prazo"
                type="date"
                value={prazo}
                onChange={(e) => setPrazo(e.target.value)}
                required
                aria-describedby="prazo-hint"
              />
              <p id="prazo-hint" className="text-xs text-muted-foreground">
                Prazo padrão: 1 semana a partir de hoje
              </p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={!selectedCliente || tiposServico.length === 0}
              aria-describedby={
                !selectedCliente
                  ? "submit-hint-cliente"
                  : tiposServico.length === 0
                  ? "submit-hint-tipo"
                  : undefined
              }
            >
              Adicionar Serviço
            </Button>
            {!selectedCliente && (
              <p id="submit-hint-cliente" className="sr-only">
                Selecione um cliente para continuar
              </p>
            )}
            {selectedCliente && tiposServico.length === 0 && (
              <p id="submit-hint-tipo" className="sr-only">
                Selecione pelo menos um tipo de serviço para continuar
              </p>
            )}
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
