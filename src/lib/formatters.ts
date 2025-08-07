export const formatCPF = (cpf: string | undefined | null): string => {
  if (!cpf) return "";
  // Remove non-digit characters and apply the mask
  const cleanCpf = cpf.replace(/\D/g, '');
  if (cleanCpf.length !== 11) return cpf; // Return original if not a full CPF
  return cleanCpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};