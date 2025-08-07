import { z } from "zod";

export const escolaridadeEnum = z.enum([
  "Ensino Fundamental Incompleto",
  "Ensino Fundamental Completo",
  "Ensino Médio Incompleto",
  "Ensino Médio Completo",
  "Ensino Superior Incompleto",
  "Ensino Superior Completo",
  "Pós-graduação",
]);

export const estadoCivilEnum = z.enum([
  "Solteiro(a)",
  "Casado(a)",
  "Divorciado(a)",
  "Viúvo(a)",
  "União Estável",
]);

export const cnhCategoriaEnum = z.enum(["A", "B", "C", "D", "E", "AB", "AC", "AD", "AE"]);

export const tipoContaBancariaEnum = z.enum(["Corrente", "Poupança", "Salário"]);

export const employeeSchema = z.object({
  id: z.string().uuid().optional(),
  createdAt: z.string().datetime().optional(),
  nomeCompleto: z.string().min(1, "Nome completo é obrigatório"),
  cpf: z.string().regex(/^\d{11}$/, "CPF inválido. Apenas números, 11 dígitos."),
  rg: z.string().optional(),
  dataNascimento: z.date({ required_error: "Data de nascimento é obrigatória" }),
  escolaridade: escolaridadeEnum.optional(),
  estadoCivil: estadoCivilEnum.optional(),
  nomeConjuge: z.string().optional(),
  telefoneConjuge: z.string().optional(),
  contatoEmergenciaNome: z.string().optional(),
  contatoEmergenciaTelefone: z.string().optional(),
  cep: z.string().optional(),
  rua: z.string().optional(),
  numero: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  uf: z.string().optional(),
  email: z.string().email("Email inválido"),
  telefone: z.string().min(1, "Telefone é obrigatório"),
  cargo: z.string().min(1, "Cargo é obrigatório"),
  salario: z.coerce.number().min(0, "Salário deve ser um valor positivo").optional(),
  dataAdmissao: z.date({ required_error: "Data de admissão é obrigatória" }),
  ctpsNumero: z.string().optional(),
  ctpsSerie: z.string().optional(),
  pis: z.string().optional(),
  tituloEleitor: z.string().optional(),
  certificadoReservista: z.string().optional(),
  cnhNumero: z.string().optional(),
  cnhCategoria: cnhCategoriaEnum.optional(),
  cnhValidade: z.date().optional(),
  banco: z.string().optional(),
  agencia: z.string().optional(),
  conta: z.string().optional(),
  tipoConta: tipoContaBancariaEnum.optional(),
});

export type Employee = z.infer<typeof employeeSchema>;