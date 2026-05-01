// POST /api/admin/encerrar { turma_id }
// Marca turma.encerrada=true. Idempotente.

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const { turma_id } = await req.json();
    if (!turma_id) {
      return NextResponse.json(
        { error: "turma_id obrigatorio" },
        { status: 400 }
      );
    }
    const sb = supabaseAdmin();
    const { error } = await sb
      .from("turmas")
      .update({ encerrada: true })
      .eq("id", turma_id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Erro" },
      { status: 500 }
    );
  }
}
