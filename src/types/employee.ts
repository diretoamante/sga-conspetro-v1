import { z } from "zod";

export const employeeSchema = z.object({
  id: z.string().optional(),
  nomeCompleto: z.string().min(3, { message: "Nome completo é obrigatório." }),
  cpf: z.string().length(11, { message: "CPF deve conter 11 dígitos." }).refine(val => /^\d+$/.test(val), { message: "CPF deve conter apenas números." }),
  dataNascimento: z.date({ required_error: "Data de nascimento é obrigatória." }),
  email: z.string().email({ message: "Formato de email inválido." }),
  telefone: z.string().min(10, { message: "Telefone inválido." }),
  cargo: z.string().min(2, { message: "Cargo é obrigatório." }),
  salario: z.coerce.number().positive({ message: "Salário deve ser um valor positivo." }),
  dataAdmissao: z.date({ required_error: "Data de admissão é obrigatória." }),
});

export type Employee = z.infer<typeof employeeSchema>;