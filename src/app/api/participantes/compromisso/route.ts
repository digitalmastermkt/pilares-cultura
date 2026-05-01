// POST /api/participantes/compromisso
// Body: { participante_id, pilar_id (1-10), acao (>=10 chars) }
// Upsert por participante_id (unique).

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const participante_id = String(body.participante_id || "").trim();
    const pilar_id = parseInt(String(body.pilar_id), 10);
    const acao = String(body.acao || "").trim();

    if (!participante_id) {
      return NextResponse.json({ error: "participante_id obrigatorio" }, { status: 400 });
    }
    if (!Number.isInteger(pilar_id) || pilar_id < 1 || pilar_id > 10) {
      return NextResponse.json({ error: "pilar_id invalido" }, { status: 400 });
    }
    if (acao.length < 10 || acao.length > 280) {
      return NextResponse.json(
        { error: "acao deve ter entre 10 e 280 caracteres" },
        { status: 400 }
      );
    }

    const sb = supabaseAdmin();

    // Confere participante + turma aberta
    const { data: p } = await sb
      .from("participantes")
      .select("id, turma_id, turmas:turma_id(encerrada)")
      .eq("id", participante_id)
      .maybeSingle();
    if (!p) return NextResponse.json({ error: "Participante nao encontrado" }, { status: 404 });
    // @ts-ignore
    const encerrada = !!p?.turmas?.encerrada;
    if (encerrada) return NextResponse.json({ error: "Turma encerrada" }, { status: 403 });

    const { error } = await sb
      .from("compromissos")
      .upsert(
        { participante_id, pilar_id, acao },
        { onConflict: "participante_id" }
      );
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
