"use client";

import type React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { storage } from "@/lib/storage";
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
import { toast } from "sonner";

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

  const onSubmit = async (data: ClienteFormData) => {
    const result = await storage.addCliente({
      nomeCompleto: data.nomeCompleto,
      celular: data.celular,
    });

    if (result) {
      toast.success(`${data.nomeCompleto} foi cadastrado com sucesso.`);
      reset();
      onSuccess();
    } else {
      toast.error("Não foi possível adicionar o cliente. Tente novamente.");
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
              className={errors.nomeCompleto ? "border-red-500" : ""}
            />
            {errors.nomeCompleto && (
              <p className="text-xs text-red-500">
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
              className={errors.celular ? "border-red-500" : ""}
            />
            <p className="text-xs text-muted-foreground">
              Digite apenas números (DDD + número)
            </p>
            {errors.celular && (
              <p className="text-xs text-red-500">{errors.celular.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Adicionando..." : "Adicionar Cliente"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
