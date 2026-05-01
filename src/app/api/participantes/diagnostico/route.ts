// POST /api/participantes/diagnostico
// Body: { participante_id, diag: { "1": 5, "2": 3, ... } }
// Substitui notas existentes (delete + insert atomico).

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const participante_id = String(body.participante_id || "").trim();
    const diag = body.diag || {};

    if (!participante_id) {
      return NextResponse.json({ error: "participante_id obrigatorio" }, { status: 400 });
    }

    const rows: { participante_id: string; pilar_id: number; nota: number }[] = [];
    for (let pid = 1; pid <= 10; pid++) {
      const v = diag[pid] ?? diag[String(pid)];
      const n = parseInt(v, 10);
      if (!Number.isInteger(n) || n < 1 || n > 5) {
        return NextResponse.json(
          { error: `Nota invalida para pilar ${pid}` },
          { status: 400 }
        );
      }
      rows.push({ participante_id, pilar_id: pid, nota: n });
    }

    const sb = supabaseAdmin();

    // Confere participante existe e turma nao encerrada
    const { data: p } = await sb
      .from("participantes")
      .select("id, turma_id, turmas:turma_id(encerrada)")
      .eq("id", participante_id)
      .maybeSingle();
    if (!p) return NextResponse.json({ error: "Participante nao encontrado" }, { status: 404 });
    // @ts-ignore — supabase relacionamento aninhado
    const encerrada = !!p?.turmas?.encerrada;
    if (encerrada) return NextResponse.json({ error: "Turma encerrada" }, { status: 403 });

    await sb.from("diagnosticos").delete().eq("participante_id", participante_id);
    const { error } = await sb.from("diagnosticos").insert(rows);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Erro inesperado" },
      { status: 500 }
    );
  }
}
