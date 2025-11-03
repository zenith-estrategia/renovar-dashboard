import { z } from "zod";

// Schema para validação de cliente
export const clienteSchema = z.object({
  nomeCompleto: z
    .string({ required_error: "Nome é obrigatório" })
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres")
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, "Nome deve conter apenas letras e espaços"),
  celular: z
    .string({ required_error: "Celular é obrigatório" })
    .min(10, "Celular deve ter pelo menos 10 dígitos")
    .max(11, "Celular deve ter no máximo 11 dígitos")
    .regex(/^\d{10,11}$/, "Celular deve conter 10 ou 11 dígitos")
    .transform((val) => val.replace(/\D/g, "")), // Remove caracteres não numéricos
});

// Schema para validação de serviço
export const servicoSchema = z.object({
  clienteId: z.string().uuid("Cliente inválido"),
  tiposServico: z
    .array(z.string())
    .min(1, "Selecione pelo menos um tipo de serviço"),
  detalhesAdicionais: z
    .string()
    .max(1000, "Detalhes muito longos")
    .optional()
    .or(z.literal("")),
  costureira: z.string().optional().or(z.literal("")),
  prazo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida")
    .refine(
      (date) => {
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return selectedDate >= today;
      },
      { message: "Prazo deve ser uma data futura" }
    ),
});

// Schema para validação de usuário (email e senha)
export const userSchema = z.object({
  email: z.string().email("Email inválido").toLowerCase().trim(),
  password: z
    .string()
    .min(8, "Senha deve ter pelo menos 8 caracteres")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Senha deve conter pelo menos uma letra minúscula, uma maiúscula e um número"
    ),
});

// Schema para validação de costureira
export const costureiraSchema = z.object({
  name: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres")
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, "Nome deve conter apenas letras e espaços"),
});

// Type inferences para usar nos componentes
export type ClienteFormData = z.infer<typeof clienteSchema>;
export type ServicoFormData = z.infer<typeof servicoSchema>;
export type UserFormData = z.infer<typeof userSchema>;
export type CostureiraFormData = z.infer<typeof costureiraSchema>;
