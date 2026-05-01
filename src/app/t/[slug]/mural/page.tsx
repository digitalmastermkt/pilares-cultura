// Mural publico — server component carrega turma, client component faz realtime.
import { notFound } from "next/navigation";
import { supabasePublic } from "@/lib/supabase";
import MuralLive from "@/components/MuralLive";

type Props = { params: { slug: string } };

export const revalidate = 0;

export default async function MuralPage({ params }: Props) {
  const supabase = supabasePublic();
  const { data: turma, error } = await supabase
    .from("turmas")
    .select("id, slug, cliente_nome, mural_anonimo, encerrada")
    .eq("slug", params.slug)
    .maybeSingle();

  if (error || !turma) notFound();

  return <MuralLive turma={turma} />;
}
