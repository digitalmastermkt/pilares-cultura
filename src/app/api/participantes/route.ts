// POST /api/participantes
// Cria (ou reaproveita) participante e retorna seu id.
// Body: { turma_id, nome, telefone (so digitos) }

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const turma_id = String(body.turma_id || "").trim();
    const nome = String(body.nome || "").trim();
    const telefone = String(body.telefone || "").replace(/\D/g, "");

    if (!turma_id || !nome || telefone.length < 10 || telefone.length > 11) {
      return NextResponse.json({ error: "Dados invalidos" }, { status: 400 });
    }

    const sb = supabaseAdmin();

    // Confere se turma existe e nao encerrada
    const { data: turma, error: errT } = await sb
      .from("turmas")
      .select("id, encerrada")
      .eq("id", turma_id)
      .maybeSingle();

    if (errT || !turma) {
      return NextResponse.json({ error: "Turma nao encontrada" }, { status: 404 });
    }
    if (turma.encerrada) {
      return NextResponse.json({ error: "Turma encerrada" }, { status: 403 });
    }

    // Tenta achar existente (mesma turma + telefone)
    const { data: existente } = await sb
      .from("participantes")
      .select("id")
      .eq("turma_id", turma_id)
      .eq("telefone", telefone)
      .maybeSingle();

    if (existente) {
      // Atualiza nome (caso tenha mudado), zera diagnosticos/compromisso pra refazer
      await sb.from("participantes").update({ nome }).eq("id", existente.id);
      await sb.from("diagnosticos").delete().eq("participante_id", existente.id);
      await sb.from("compromissos").delete().eq("participante_id", existente.id);
      return NextResponse.json({ id: existente.id, reused: true });
    }

    const { data: novo, error: errN } = await sb
      .from("participantes")
      .insert({ turma_id, nome, telefone })
      .select("id")
      .single();

    if (errN || !novo) {
      return NextResponse.json(
        { error: errN?.message || "Falha ao criar" },
        { status: 500 }
      );
    }
    return NextResponse.json({ id: novo.id, reused: false });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Erro inesperado" },
      { status: 500 }
    );
  }
}
