// Mascara e validacao de telefone brasileiro (celular: 11 digitos)

export function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").substring(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.substring(0, 2)}) ${digits.substring(2)}`;
  if (digits.length <= 11) {
    // celular: 11 digitos -> (XX) XXXXX-XXXX
    if (digits.length === 11) {
      return `(${digits.substring(0, 2)}) ${digits.substring(2, 7)}-${digits.substring(7, 11)}`;
    }
    // fixo: 10 digitos -> (XX) XXXX-XXXX
    return `(${digits.substring(0, 2)}) ${digits.substring(2, 6)}-${digits.substring(6)}`;
  }
  return value;
}

export function unmaskPhone(value: string): string {
  return value.replace(/\D/g, "");
}

export function isValidPhone(value: string): boolean {
  const d = unmaskPhone(value);
  // aceita celular (11) ou fixo (10) BR
  return d.length === 10 || d.length === 11;
}
