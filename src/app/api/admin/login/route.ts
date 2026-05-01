import { NextResponse } from "next/server";
import { getAdminPassword, setAdminCookie } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    if (typeof password !== "string") {
      return NextResponse.json({ error: "password obrigatorio" }, { status: 400 });
    }
    const real = getAdminPassword();
    if (password !== real) {
      return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
    }
    setAdminCookie(real);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Erro" },
      { status: 500 }
    );
  }
}
