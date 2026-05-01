// Geracao de slug a partir do nome do cliente.
// Padrao: kebab-case + sufixo random curto (3 chars hex) pra evitar colisao.

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // tira acentos
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 40);
}

export function randomSuffix(len = 3): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789"; // sem 0/o/1/i/l ambiguos
  let s = "";
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export function generateTurmaSlug(clienteNome: string): string {
  const base = slugify(clienteNome) || "turma";
  return `${base}-${randomSuffix(4)}`;
}
