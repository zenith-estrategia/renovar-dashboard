"use client";

import type React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clienteSchema, type ClienteFormData } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAddCliente } from "@/lib/hooks/use-storage";
import { Loader2 } from "lucide-react";

interface ClientFormProps {
  onSuccess: () => void;
}

export function ClientForm({ onSuccess }: ClientFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    control,
  } = useForm<ClienteFormData>({
    resolver: zodResolver(clienteSchema),
    defaultValues: {
      nomeCompleto: "",
      celular: "",
    },
  });

  const addCliente = useAddCliente();

  const formatarCelularParcial = (valor: string): string => {
    const numeros = (valor || "").replace(/\D/g, "").slice(0, 11);
    const ddd = numeros.slice(0, 2);
    const nono = numeros.slice(2, 3);
    const parte1 = numeros.slice(3, 7);
    const parte2 = numeros.slice(7, 11);

    if (numeros.length === 0) return "";
    if (numeros.length <= 2) return `(${ddd}`;
    if (numeros.length === 3) return `(${ddd}) ${nono}`;
    if (numeros.length <= 7) return `(${ddd}) ${nono} ${parte1}`;
    return `(${ddd}) ${nono} ${parte1}-${parte2}`;
  };

  const onSubmit = async (data: ClienteFormData) => {
    try {
      await addCliente.mutateAsync({
        nomeCompleto: data.nomeCompleto,
        celular: data.celular,
      });

      reset();
      onSuccess();
    } catch {
      // Erro já é tratado pelo hook
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Novo Cliente</CardTitle>
        <CardDescription>Adicione um novo cliente ao sistema</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome Completo</Label>
            <Input
              id="nome"
              type="text"
              placeholder="Maria Silva"
              {...register("nomeCompleto")}
              disabled={isSubmitting}
              aria-invalid={errors.nomeCompleto ? "true" : "false"}
              aria-describedby={
                errors.nomeCompleto ? "nome-error nome-hint" : "nome-hint"
              }
              className={errors.nomeCompleto ? "border-red-500" : ""}
            />
            <p id="nome-hint" className="sr-only">
              Digite o nome completo do cliente
            </p>
            {errors.nomeCompleto && (
              <p id="nome-error" className="text-xs text-red-500" role="alert">
                {errors.nomeCompleto.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="celular">Celular</Label>
            <Controller
              name="celular"
              control={control}
              defaultValue=""
              render={({ field }) => (
                <Input
                  id="celular"
                  type="tel"
                  placeholder="(17) 9 9999-9999"
                  value={formatarCelularParcial(field.value || "")}
                  onChange={(e) => {
                    const numerosSomente = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 11);
                    field.onChange(numerosSomente);
                  }}
                  onBlur={field.onBlur}
                  disabled={isSubmitting}
                  aria-invalid={errors.celular ? "true" : "false"}
                  aria-describedby={
                    errors.celular
                      ? "celular-error celular-hint"
                      : "celular-hint"
                  }
                  className={errors.celular ? "border-red-500" : ""}
                />
              )}
            />
            {errors.celular && (
              <p
                id="celular-error"
                className="text-xs text-red-500"
                role="alert"
              >
                {errors.celular.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className={`w-full ${
              isSubmitting ? "cursor-not-allowed" : "cursor-pointer"
            }`}
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2
                  className="mr-2 h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
                <span aria-live="polite">Adicionando...</span>
              </>
            ) : (
              "Adicionar Cliente"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
