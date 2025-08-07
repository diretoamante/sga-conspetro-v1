import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function validateCPF(cpf: string | undefined | null): boolean {
  if (!cpf) return false;
  
  const cpfClean = cpf.replace(/[^\d]+/g, '');
  
  if (cpfClean.length !== 11 || !!cpfClean.match(/(\d)\1{10}/)) {
    return false;
  }

  const digits = cpfClean.split('').map(Number);

  const calcDigit = (slice: number[]): number => {
    let sum = 0;
    for (let i = 0, j = slice.length + 1; i < slice.length; i++, j--) {
      sum += slice[i] * j;
    }
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  const dv1 = calcDigit(digits.slice(0, 9));
  if (dv1 !== digits[9]) {
    return false;
  }

  const dv2 = calcDigit(digits.slice(0, 10));
  if (dv2 !== digits[10]) {
    return false;
  }

  return true;
}