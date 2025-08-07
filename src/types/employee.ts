import { z } from "zod";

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

// Função para validar CPF
function validateCPF(cpfStr: string): boolean {
  const cpf = cpfStr.replace(/[^\d]+/g, '');
  if (cpf.length !== 11 || /^(.)\1+$/.test(cpf)) {
    return false;
  }
  let sum = 0;
  let remainder;
  for (let i = 1; i <= 9; i++) {
    sum = sum + parseInt(cpf.substring(i - 1, i)) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) {
    remainder = 0;
  }
  if (remainder !== parseInt(cpf.substring(9, 10))) {
    return false;
  }
  sum = 0;
  for (let i = 1; i <= 10; i++) {
    sum = sum + parseInt(cpf.substring(i - 1, i)) * (12 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) {
    remainder = 0;
  }
  if (remainder !== parseInt(cpf.substring(10, 11))) {
    return false;
  }
  return true;
}

export const employeeSchema = z.object({
  id: z.string().optional(),
  
  // Dados Pessoais
  nomeCompleto: z.string().min(3, { message: "Nome completo é obrigatório." }),
  cpf: z.string()
    .min(11, { message: "CPF deve conter 11 dígitos." })
    .max(11, { message: "CPF deve conter 11 dígitos." })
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