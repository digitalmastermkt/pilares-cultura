// /admin/turmas/[slug] — detalhe da turma (admin)
import { redirect, notFound } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";
import TurmaDetalhe from "./TurmaDetalhe";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export default async function TurmaPage({ params }: Props) {
  if (!isAdminAuthenticated()) redirect("/admin");

  const sb = supabaseAdmin();
  const { data: turma } = await sb
    .from("turmas")
    .select("id, slug, cliente_nome, mural_anonimo, encerrada, criada_em")
    .eq("slug", params.slug)
    .maybeSingle();
  if (!turma) notFound();

  // Reconstroi a URL absoluta da turma para o QR
  const h = headers();
  const host = h.get("host") || "pilares.salatielbatista.com.br";
  const proto = h.get("x-forwarded-proto") || "https";
  const turmaUrl = `${proto}://${host}/t/${turma.slug}`;

  return <TurmaDetalhe turma={turma} turmaUrl={turmaUrl} />;
}
