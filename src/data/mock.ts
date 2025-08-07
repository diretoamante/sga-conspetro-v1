import { Employee } from "@/types/employee";

// Simulação de um banco de dados em memória
export let employeesDB: Employee[] = [
  {
    id: "1",
    nomeCompleto: "Ana Paula da Silva",
    cpf: "12345678901",
    dataNascimento: new Date("1990-05-15T00:00:00"),
    email: "ana.paula@email.com",
    telefone: "11987654321",
    cargo: "Engenheira Civil",
    salario: 12000,
    dataAdmissao: new Date("2020-01-10T00:00:00"),
  },
  {
    id: "2",
    nomeCompleto: "Carlos Alberto Souza",
    cpf: "10987654321",
    dataNascimento: new Date("1985-11-20T00:00:00"),
    email: "carlos.souza@email.com",
    telefone: "21912345678",
    cargo: "Mestre de Obras",
    salario: 7500,
    dataAdmissao: new Date("2018-03-22T00:00:00"),
  },
];