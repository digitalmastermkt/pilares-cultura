// Server component: carrega turma e passa pra tela do participante.
import { notFound } from "next/navigation";
import { supabasePublic } from "@/lib/supabase";
import ParticipanteApp from "./ParticipanteApp";

type Props = { params: { slug: string } };

export const revalidate = 0;

export default async function ParticipantePage({ params }: Props) {
  const supabase = supabasePublic();
  const { data: turma, error } = await supabase
    .from("turmas")
    .select("id, slug, cliente_nome, mural_anonimo, encerrada")
    .eq("slug", params.slug)
    .maybeSingle();

  if (error || !turma) {
    notFound();
  }

  return <ParticipanteApp turma={turma} />;
}
