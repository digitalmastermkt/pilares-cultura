// /admin/turmas — lista de turmas
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Props = { searchParams: { flash?: string } };

export default async function TurmasPage({ searchParams }: Props) {
  if (!isAdminAuthenticated()) redirect("/admin");

  const sb = supabaseAdmin();
  const { data: turmas } = await sb
    .from("turmas")
    .select("id, slug, cliente_nome, mural_anonimo, encerrada, criada_em")
    .order("criada_em", { ascending: false });

  const flashMap: Record<string, string> = {
    turma_excluida: "Turma excluída.",
    turma_criada: "Turma criada.",
  };
  const flashMsg = searchParams.flash ? flashMap[searchParams.flash] : null;

  return (
    <main className="app-wrap-wide">
      <header className="text-center mb-8 pb-6 border-b border-ink-700">
        <div className="overline mb-3 text-teal-500">
          Painel do palestrante
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl text-paper-50 leading-tight">
          Minhas turmas
        </h1>
      </header>

      {flashMsg && (
        <div className="card card-success p-4 mb-5 animate-fade-in">
          <div className="text-sm text-paper-50">
            <span className="text-success-500 font-semibold">✓</span> {flashMsg}
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6 gap-3 flex-wrap">
        <Link
          href="/admin/turmas/nova"
          className="btn-primary"
          style={{ width: "auto" }}
        >
          + Nova turma
        </Link>
        <form action="/api/admin/logout" method="POST">
          <button className="btn-secondary" type="submit">
            Sair
          </button>
        </form>
      </div>

      {(turmas || []).length === 0 ? (
        <div className="card p-8 text-center text-paper-400 italic">
          Nenhuma turma criada ainda.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(turmas || []).map((t) => (
            <Link
              key={t.id}
              href={`/admin/turmas/${t.slug}`}
              className="card card-hover p-5 block"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-paper-50 text-base mb-1 truncate">
                    {t.cliente_nome}
                  </div>
                  <div className="text-xs text-paper-400 font-mono">/{t.slug}</div>
                  <div className="text-[11px] text-paper-400 mt-2">
                    {new Date(t.criada_em).toLocaleDateString("pt-BR")}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  {t.encerrada ? (
                    <span className="pill pill-muted">Encerrada</span>
                  ) : (
                    <span className="pill pill-success">Ativa</span>
                  )}
                  {t.mural_anonimo && (
                    <span className="pill pill-muted">Anônimo</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
