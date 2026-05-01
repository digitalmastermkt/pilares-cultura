// Autenticacao simples por senha + cookie httpOnly. Nao e multi-usuario.
// Apenas um Salatiel acessa /admin.

import { cookies } from "next/headers";

export const ADMIN_COOKIE = "pilares_admin";
const SEVEN_DAYS = 60 * 60 * 24 * 7;

export function getAdminPassword(): string {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error("ADMIN_PASSWORD nao configurado");
  return pw;
}

export function isAdminAuthenticated(): boolean {
  const c = cookies().get(ADMIN_COOKIE);
  if (!c) return false;
  try {
    return c.value === getAdminPassword();
  } catch {
    return false;
  }
}

export function setAdminCookie(value: string) {
  cookies().set({
    name: ADMIN_COOKIE,
    value,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SEVEN_DAYS,
  });
}

export function clearAdminCookie() {
  cookies().delete(ADMIN_COOKIE);
}
