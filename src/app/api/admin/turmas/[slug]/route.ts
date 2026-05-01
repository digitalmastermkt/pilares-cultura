// DELETE /api/admin/turmas/[slug]
// Exclui a turma e tudo que cascateia (participantes, diagnosticos, compromissos)
// via FK ON DELETE CASCADE definidas em supabase/schema.sql.
//
// Auth: cookie httpOnly admin (mesma validacao das outras rotas).

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Params = { params: { slug: string } };

export async function DELETE(_req: Request, { params }: Params) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const slug = (params.slug || "").trim();
  if (!slug) {
    return NextResponse.json({ error: "slug obrigatorio" }, { status: 400 });
  }

  try {
    const sb = supabaseAdmin();

    // Confirma existencia antes de deletar (404 explicito ajuda no debugging)
    const { data: turma, error: findErr } = await sb
      .from("turmas")
      .select("id, slug")
      .eq("slug", slug)
      .maybeSingle();

    if (findErr) {
      return NextResponse.json({ error: findErr.message }, { status: 500 });
    }
    if (!turma) {
      return NextResponse.json({ error: "turma nao encontrada" }, { status: 404 });
    }

    // Belt-and-suspenders: deleta filhos manualmente caso o schema da instancia
    // nao tenha ON DELETE CASCADE configurado (alguns projetos antigos podem
    // ter sido aplicados antes do schema atual). Erros aqui nao interrompem
    // a operacao principal — sao logados.
    const { data: parts } = await sb
      .from("participantes")
      .select("id")
      .eq("turma_id", turma.id);
    const partIds = (parts || []).map((p: { id: string }) => p.id);
    if (partIds.length > 0) {
      // diagnosticos e compromissos cascateiam de participantes,
      // mas se a FK nao tiver cascade, garantimos ordem manual.
      await sb.from("diagnosticos").delete().in("participante_id", partIds);
      await sb.from("compromissos").delete().in("participante_id", partIds);
      await sb.from("participantes").delete().in("id", partIds);
    }

    const { error: delErr } = await sb
      .from("turmas")
      .delete()
      .eq("id", turma.id);

    if (delErr) {
      return NextResponse.json({ error: delErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, slug: turma.slug });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Erro" },
      { status: 500 }
    );
  }
}
