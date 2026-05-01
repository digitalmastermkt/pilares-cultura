// Home publica.
// Comportamento: busca turmas abertas (encerrada=false) e renderiza:
//   A) zero turmas -> hero "Nenhuma palestra ativa"
//   B) 1 turma     -> hero com cliente_nome + CTA grande "Entrar na palestra"
//   C) 2+ turmas   -> lista de cards com link "Entrar"
// Cache: revalidate 10s (poupa Supabase, latencia aceitavel pra palestra ao vivo).

import Link from "next/link";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabase";
import { ADMIN_COOKIE } from "@/lib/admin-auth";

export const revalidate = 10;

type TurmaAberta = {
  slug: string;
  cliente_nome: string;
  criada_em: string;
};

async function fetchTurmasAbertas(): Promise<TurmaAberta[]> {
  try {
    const sb = supabaseAdmin();
    const { data, error } = await sb
      .from("turmas")
      .select("slug, cliente_nome, criada_em")
      .eq("encerrada", false)
      .order("criada_em", { ascending: false });
    if (error) {
      // eslint-disable-next-line no-console
      console.warn("[home] supabase erro:", error.message);
      return [];
    }
    return (data ?? []) as TurmaAberta[];
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("[home] supabaseAdmin indisponivel:", (err as Error).message);
    return [];
  }
}

function formatDataPtBr(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "America/Sao_Paulo",
    });
  } catch {
    return "";
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const turmas = await fetchTurmasAbertas();
  if (turmas.length === 1) {
    const t = turmas[0];
    return {
      title: `Pilares + Cultura · ${t.cliente_nome} ao vivo`,
      description: `Palestra ao vivo: ${t.cliente_nome}. Entre direto na dinamica Pilares + Cultura com Salatiel Batista.`,
    };
  }
  if (turmas.length > 1) {
    return {
      title: `Pilares + Cultura · ${turmas.length} palestras ao vivo`,
      description:
        "Palestras Pilares + Cultura ao vivo agora com Salatiel Batista. Escolha sua turma e participe.",
    };
  }
  return {
    title: "Pilares + Cultura — Salatiel Batista",
    description:
      "Dinamica Pilares + Cultura do metodo GPMV. Diagnostico individual e mural realtime para palestras.",
  };
}

export default async function HomePage() {
  const turmas = await fetchTurmasAbertas();
  const adminLogado = Boolean(cookies().get(ADMIN_COOKIE));

  return (
    <main className="app-wrap-wide flex flex-col min-h-screen">
      <div className="flex-1 flex flex-col justify-center">
        {turmas.length === 0 && <CasoVazio />}
        {turmas.length === 1 && <CasoUnica turma={turmas[0]} />}
        {turmas.length > 1 && <CasoMultiplas turmas={turmas} />}
      </div>

      <Footer adminLogado={adminLogado} />
    </main>
  );
}

/* ---------------------------------------------------------------- */
/* Caso A — nenhuma turma aberta                                     */
/* ---------------------------------------------------------------- */
function CasoVazio() {
  return (
    <section className="text-center max-w-xl mx-auto py-12 animate-fade-in">
      <div className="overline mb-4 text-paper-400">Pilares + Cultura</div>
      <h1 className="font-display text-3xl sm:text-4xl text-paper-50 mb-4 leading-tight">
        Nenhuma palestra ativa no momento
      </h1>
      <p className="text-base text-paper-400 leading-relaxed">
        Quando a proxima palestra comecar, ela aparecera aqui.
      </p>
      <div
        aria-hidden
        className="mt-10 mx-auto w-16 h-[2px] bg-teal-500/40 rounded-full"
      />
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Caso B — exatamente 1 turma aberta                                */
/* ---------------------------------------------------------------- */
function CasoUnica({ turma }: { turma: TurmaAberta }) {
  const data = formatDataPtBr(turma.criada_em);
  return (
    <section className="text-center max-w-2xl mx-auto py-8 animate-fade-in">
      <div className="overline mb-5 text-teal-500 inline-flex items-center gap-2">
        <span className="live-dot" aria-hidden />
        Palestra ao vivo
      </div>

      <h1 className="font-display text-4xl sm:text-5xl text-paper-50 mb-3 leading-tight">
        {turma.cliente_nome}
      </h1>

      <p className="text-sm sm:text-base text-paper-400 mb-10">
        Pilares + Cultura · {data}
      </p>

      <Link
        href={`/t/${turma.slug}`}
        aria-label={`Entrar na palestra ${turma.cliente_nome}`}
        className="btn-primary inline-flex"
        style={{ width: "auto", padding: "18px 36px", fontSize: "16px" }}
      >
        Entrar na palestra
        <span aria-hidden>→</span>
      </Link>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Caso C — 2 ou mais turmas abertas                                 */
/* ---------------------------------------------------------------- */
function CasoMultiplas({ turmas }: { turmas: TurmaAberta[] }) {
  return (
    <section className="max-w-3xl mx-auto py-8 animate-fade-in w-full">
      <header className="text-center mb-8">
        <div className="overline mb-3 text-teal-500 inline-flex items-center gap-2">
          <span className="live-dot" aria-hidden />
          Ao vivo agora
        </div>
        <h1 className="font-display text-3xl sm:text-4xl text-paper-50 leading-tight">
          Palestras ao vivo agora
        </h1>
        <p className="text-sm text-paper-400 mt-3">
          Pilares + Cultura · escolha a sua turma para entrar.
        </p>
      </header>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {turmas.map((t) => (
          <li key={t.slug}>
            <TurmaCard turma={t} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function TurmaCard({ turma }: { turma: TurmaAberta }) {
  const data = formatDataPtBr(turma.criada_em);
  return (
    <Link
      href={`/t/${turma.slug}`}
      aria-label={`Entrar na palestra ${turma.cliente_nome}`}
      className="card card-hover card-accent p-5 flex items-center justify-between gap-4 group"
    >
      <div className="min-w-0 flex-1">
        <div className="font-heading text-lg text-paper-50 mb-1 truncate">
          {turma.cliente_nome}
        </div>
        <div className="text-xs text-paper-400">{data}</div>
      </div>
      <span
        className="pill pill-success flex-shrink-0"
        aria-hidden
      >
        Entrar →
      </span>
    </Link>
  );
}

/* ---------------------------------------------------------------- */
/* Footer (discreto)                                                 */
/* ---------------------------------------------------------------- */
function Footer({ adminLogado }: { adminLogado: boolean }) {
  return (
    <footer className="mt-16 pt-6 border-t border-ink-700 text-center">
      <div className="text-xs text-paper-400">
        <a
          href="https://salatielbatista.com.br"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-paper-50 transition-colors"
        >
          Salatiel Batista
        </a>
        <span className="mx-2 text-ink-700">·</span>
        <span>Mentor de empresarios em IA</span>
      </div>
      {adminLogado && (
        <div className="mt-3">
          <Link
            href="/admin/turmas"
            className="text-[11px] text-paper-400 hover:text-teal-500 transition-colors"
          >
            Painel admin
          </Link>
        </div>
      )}
    </footer>
  );
}
