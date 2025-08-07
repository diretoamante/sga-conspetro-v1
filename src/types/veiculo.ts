import { z } from "zod";

export const veiculoStatusEnum = z.enum([
  "Disponível",
  "Em Uso",
  "Em Manutenção",
  "Vendido",
  "Inativo",
]);

export const veiculoTipoEnum = z.enum([
    "Carro",
    "Caminhão",
    "Van",
    "Ônibus",
    "Máquina",
    "Outro"
]);

export const veiculoSchema = z.object({
  id: z.string().optional(),
  placa: z.string().min(7, { message: "A placa deve ter no mínimo 7 caracteres." }).max(8, { message: "A placa deve ter no máximo 8 caracteres."}),
  marca: z.string().min(2, { message: "A marca é obrigatória." }),
  modelo: z.string().min(2, { message: "O modelo é obrigatório." }),
  ano_fabricacao: z.coerce.number().int().min(1950, { message: "Ano inválido." }).max(new Date().getFullYear() + 1, { message: "Ano inválido." }),
  ano_modelo: z.coerce.number().int().min(1950, { message: "Ano inválido." }).max(new Date().getFullYear() + 1, { message: "Ano inválido." }),
  tipo: veiculoTipoEnum,
  status: veiculoStatusEnum,
  renavam: z.string().optional(),
  chassi: z.string().optional(),
  observacoes: z.string().optional(),
});

export type Veiculo = z.infer<typeof veiculoSchema>;