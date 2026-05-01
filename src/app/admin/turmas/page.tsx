// /admin/turmas — lista de turmas
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function TurmasPage() {
  if (!isAdminAuthenticated()) redirect("/admin");

  const sb = supabaseAdmin();
  const { data: turmas } = await sb
    .from("turmas")
    .select("id, slug, cliente_nome, mural_anonimo, encerrada, criada_em")
    .order("criada_em", { ascending: false });

  return (
    <main className="app-wrap">
      <header className="text-center mb-7 pb-5 border-b-2 border-accent">
        <div className="text-[11px] tracking-[3px] uppercase text-accent font-bold mb-2">
          PAINEL DO PALESTRANTE
        </div>
        <h1 className="text-2xl text-primary font-bold leading-tight mb-1">
          Minhas turmas
        </h1>
      </header>

      <div className="flex justify-between items-center mb-5">
        <Link
          href="/admin/turmas/nova"
          className="btn-primary inline-block"
          style={{ width: "auto", padding: "12px 18px" }}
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
        <div className="card p-8 text-center text-muted italic">
          Nenhuma turma criada ainda.
        </div>
      ) : (
        <div className="space-y-3">
          {(turmas || []).map((t) => (
            <Link
              key={t.id}
              href={`/admin/turmas/${t.slug}`}
              className="card p-4 block hover:shadow-strong transition-shadow"
            >
              <div className="flex justify-between items-start gap-3">
                <div>
                  <div className="font-bold text-primary text-base mb-0.5">
                    {t.cliente_nome}
                  </div>
                  <div className="text-xs text-muted">/{t.slug}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {t.encerrada ? (
                    <span className="bg-[#dadada] text-ink text-[10px] uppercase tracking-wider rounded px-2 py-0.5 font-bold">
                      Encerrada
                    </span>
                  ) : (
                    <span className="bg-success text-white text-[10px] uppercase tracking-wider rounded px-2 py-0.5 font-bold">
                      Ativa
                    </span>
                  )}
                  {t.mural_anonimo && (
                    <span className="text-[10px] text-muted uppercase tracking-wider">
                      Anônimo
                    </span>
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
