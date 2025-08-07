import { z } from "zod";
import { validateCPF } from "@/lib/utils";

// Enums for select fields
export const escolaridadeEnum = z.enum([
  "Analfabeto",
  "Fundamental Incompleto",
  "Fundamental Completo",
  "Médio Incompleto",
  "Médio Completo",
  "Superior Incompleto",
  "Superior Completo",
  "Pós-graduação",
  "Mestrado",
  "Doutorado",
]);

export const estadoCivilEnum = z.enum([
  "Solteiro(a)",
  "Casado(a)",
  "Divorciado(a)",
  "Viúvo(a)",
  "União Estável",
]);

export const cnhCategoriaEnum = z.enum(["A", "B", "C", "D", "E", "AB", "AC", "AD", "AE"]);

export const tipoContaBancariaEnum = z.enum(["Corrente", "Poupança"]);


export const employeeSchema = z.object({
  id: z.string().optional(),
  
  // Dados Pessoais
  nomeCompleto: z.string().min(3, { message: "Nome completo é obrigatório." }),
  cpf: z.string()
    .min(1, { message: "CPF é obrigatório." })
    .refine(validateCPF, { message: "CPF inválido." }),
  rg: z.string().optional(),
  dataNascimento: z.date({ required_error: "Data de nascimento é obrigatória." }),
  escolaridade: escolaridadeEnum.optional(),
  estadoCivil: estadoCivilEnum.optional(),
  nomeConjuge: z.string().optional(),
  telefoneConjuge: z.string().optional(),
  contatoEmergenciaNome: z.string().optional(),
  contatoEmergenciaTelefone: z.string().optional(),

  // Endereço
  cep: z.string().optional(),
  rua: z.string().optional(),
  numero: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  uf: z.string().optional(),

  // Contato
  email: z.string().email({ message: "Formato de email inválido." }),
  telefone: z.string().min(10, { message: "Telefone inválido." }),

  // Dados Profissionais
  cargo: z.string().min(2, { message: "Cargo é obrigatório." }),
  salario: z.coerce.number().positive({ message: "Salário deve ser um valor positivo." }),
  dataAdmissao: z.date({ required_error: "Data de admissão é obrigatória." }),
  ctpsNumero: z.string().optional(),
  ctpsSerie: z.string().optional(),
  pis: z.string().optional(),
  tituloEleitor: z.string().optional(),
  certificadoReservista: z.string().optional(),

  // CNH
  cnhNumero: z.string().optional(),
  cnhCategoria: cnhCategoriaEnum.optional(),
  cnhValidade: z.date().optional(),

  // Dados Bancários
  banco: z.string().optional(),
  agencia: z.string().optional(),
  conta: z.string().optional(),
  tipoConta: tipoContaBancariaEnum.optional(),
});

export type Employee = z.infer<typeof employeeSchema>;