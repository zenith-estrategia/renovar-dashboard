import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AddUserForm } from "@/components/add-user-form";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Administração de Usuários</h1>
      <p className="text-muted-foreground mb-6">
        Adicione novos usuários ao sistema Oficina Renovar.
      </p>
      <AddUserForm />
    </div>
  );
}
