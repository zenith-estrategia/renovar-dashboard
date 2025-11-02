"use client";

import type React from "react";
import { useForm } from "react-hook-form";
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

interface ClientFormProps {
  onSuccess: () => void;
}

export function ClientForm({ onSuccess }: ClientFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<ClienteFormData>({
    resolver: zodResolver(clienteSchema),
  });

  const addCliente = useAddCliente();

  const onSubmit = async (data: ClienteFormData) => {
    try {
      await addCliente.mutateAsync({
        nomeCompleto: data.nomeCompleto,
        celular: data.celular,
      });

      reset();
      onSuccess();
    } catch (error) {
      // Erro já é tratado pelo hook
    }
  };

  const formatarCelularInput = (valor: string) => {
    const numeros = valor.replace(/\D/g, "").slice(0, 11);
    setValue("celular", numeros, { shouldValidate: true });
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
            <Input
              id="celular"
              type="tel"
              placeholder="11999999999"
              {...register("celular")}
              onChange={(e) => formatarCelularInput(e.target.value)}
              disabled={isSubmitting}
              aria-invalid={errors.celular ? "true" : "false"}
              aria-describedby={
                errors.celular
                  ? "celular-error celular-hint"
                  : "celular-hint"
              }
              className={errors.celular ? "border-red-500" : ""}
            />
            <p id="celular-hint" className="text-xs text-muted-foreground">
              Digite apenas números (DDD + número)
            </p>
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
            className="w-full"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? "Adicionando..." : "Adicionar Cliente"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
