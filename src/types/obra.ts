import { z } from "zod";

export const obraStatusEnum = z.enum([
  "Em Licitação",
  "Em Andamento",
  "Concluída",
  "Cancelada",
  "Pausada",
]);

export const obraSchema = z.object({
  id: z.string().optional(),
  nome: z.string().min(3, { message: "O nome da obra é obrigatório." }),
  numeroContrato: z.string().min(1, { message: "O número do contrato é obrigatório." }),
  cliente: z.string().min(2, { message: "O nome do cliente é obrigatório." }),
  dataInicio: z.date({ required_error: "A data de início é obrigatória." }),
  dataTerminoPrevista: z.date({ required_error: "A data de término prevista é obrigatória." }),
  valor: z.coerce.number().positive({ message: "O valor deve ser positivo." }),
  status: obraStatusEnum,
});

export type Obra = z.infer<typeof obraSchema>;