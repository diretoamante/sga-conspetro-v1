import { Obra } from "@/types/obra";

export let obrasDB: Obra[] = [
  {
    id: "obra-1",
    nome: "Recapeamento da Av. Principal",
    numeroContrato: "CT-2024-001",
    cliente: "Prefeitura Municipal de Exemplo",
    dataInicio: new Date("2024-06-01T00:00:00"),
    dataTerminoPrevista: new Date("2024-12-31T00:00:00"),
    valor: 1500000.00,
    status: "Em Andamento",
  },
  {
    id: "obra-2",
    nome: "Construção da Ponte Rio Claro",
    numeroContrato: "CT-2023-058",
    cliente: "Governo do Estado",
    dataInicio: new Date("2023-09-15T00:00:00"),
    dataTerminoPrevista: new Date("2025-03-30T00:00:00"),
    valor: 5200000.00,
    status: "Em Andamento",
  },
  {
    id: "obra-3",
    nome: "Manutenção da Praça Central",
    numeroContrato: "CT-2024-015",
    cliente: "Prefeitura Municipal de Exemplo",
    dataInicio: new Date("2024-08-01T00:00:00"),
    dataTerminoPrevista: new Date("2024-09-30T00:00:00"),
    valor: 250000.00,
    status: "Em Licitação",
  },
];