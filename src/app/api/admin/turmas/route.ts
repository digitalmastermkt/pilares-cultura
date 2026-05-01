// GET /api/admin/turmas — lista todas (auth required)
// POST /api/admin/turmas — cria nova { cliente_nome, mural_anonimo }

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";
import { generateTurmaSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("turmas")
    .select("id, slug, cliente_nome, mural_anonimo, encerrada, criada_em")
    .order("criada_em", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ turmas: data || [] });
}

export async function POST(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const cliente_nome = String(body.cliente_nome || "").trim();
    const mural_anonimo = !!body.mural_anonimo;
    if (cliente_nome.length < 2) {
      return NextResponse.json(
        { error: "cliente_nome obrigatorio" },
        { status: 400 }
      );
    }
    const sb = supabaseAdmin();

    // Tenta gerar slug unico (até 5 tentativas)
    let slug = generateTurmaSlug(cliente_nome);
    for (let i = 0; i < 5; i++) {
      const { data: dup } = await sb
        .from("turmas")
        .select("id")
        .eq("slug", slug)
        .maybeSingle();
      if (!dup) break;
      slug = generateTurmaSlug(cliente_nome);
    }

    const { data, error } = await sb
      .from("turmas")
      .insert({ cliente_nome, mural_anonimo, slug })
      .select("id, slug")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ id: data.id, slug: data.slug });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Erro" },
      { status: 500 }
    );
  }
}
