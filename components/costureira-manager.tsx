"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, UserCircle } from "lucide-react";
import { storage } from "@/lib/storage";
import type { Costureira } from "@/lib/types";
import { toast } from "sonner";

export function CostureiraManager() {
  const [costureiras, setCostureiras] = useState<Costureira[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const data = await storage.getCostureiras();
        if (!cancelled) {
          setCostureiras(data);
          setLoading(false);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error loading costureiras:", error);
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);

    if (editingId) {
      const previousCostureiras = [...costureiras];
      setCostureiras(
        costureiras.map((c) =>
          c.id === editingId ? { ...c, name: name.trim() } : c
        )
      );
      handleClose();

      const success = await storage.updateCostureira(editingId, name.trim());
      if (success) {
        toast.success("As informações foram atualizadas com sucesso.");
      } else {
        setCostureiras(previousCostureiras);
        toast.error("Não foi possível atualizar a costureira.");
      }
    } else {
      const result = await storage.addCostureira(name.trim());
      if (result) {
        setCostureiras([...costureiras, result]);
        toast.success("Nova costureira cadastrada com sucesso.");
        handleClose();
      } else {
        toast.error("Não foi possível adicionar a costureira.");
      }
    }

    setSubmitting(false);
  };

  const handleEdit = (costureira: Costureira) => {
    setEditingId(costureira.id);
    setName(costureira.name);
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover esta costureira?")) return;

    const previousCostureiras = [...costureiras];
    setCostureiras(costureiras.filter((c) => c.id !== id));

    const success = await storage.deleteCostureira(id);
    if (success) {
      toast.success("A costureira foi removida com sucesso.");
    } else {
      setCostureiras(previousCostureiras);
      toast.error("Não foi possível remover a costureira.");
    }
  };

  const handleClose = () => {
    setDialogOpen(false);
    setEditingId(null);
    setName("");
  };

  if (loading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Carregando...
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Gerenciar Costureiras</CardTitle>
            <CardDescription>
              Adicione, edite ou remova costureiras da equipe
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={() => setEditingId(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "Editar Costureira" : "Nova Costureira"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Digite o nome da costureira"
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleClose}
                    disabled={submitting}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting
                      ? "Salvando..."
                      : editingId
                      ? "Salvar"
                      : "Adicionar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {costureiras.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Nenhuma costureira cadastrada
          </p>
        ) : (
          <div className="space-y-2">
            {costureiras.map((costureira) => (
              <div
                key={costureira.id}
                className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserCircle className="h-6 w-6 text-primary" />
                  </div>
                  <span className="font-medium">{costureira.name}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEdit(costureira)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(costureira.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
