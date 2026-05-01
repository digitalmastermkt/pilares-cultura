"use client";

// Mural realtime via Supabase. Reload total a cada evento (volume baixo justifica simplicidade).

import { useEffect, useState } from "react";
import { PILARES, pilarById } from "@/lib/pilares";
import { supabasePublic } from "@/lib/supabase";

type Turma = {
  id: string;
  slug: string;
  cliente_nome: string;
  mural_anonimo: boolean;
  encerrada: boolean;
};

type Snapshot = {
  participantes: { id: string; nome: string }[];
  diagnosticos: { participante_id: string; pilar_id: number; nota: number }[];
  compromissos: {
    id: string;
    participante_id: string;
    pilar_id: number;
    acao: string;
    criado_em: string;
  }[];
};

export default function MuralLive({ turma }: { turma: Turma }) {
  const [snap, setSnap] = useState<Snapshot>({
    participantes: [],
    diagnosticos: [],
    compromissos: [],
  });
  const [loading, setLoading] = useState(true);

  async function load() {
    const supabase = supabasePublic();
    const { data: parts } = await supabase
      .from("participantes")
      .select("id, nome")
      .eq("turma_id", turma.id);

    const partIds = (parts || []).map((p) => p.id);

    let diags: any[] = [];
    let comps: any[] = [];
    if (partIds.length > 0) {
      const [{ data: d }, { data: c }] = await Promise.all([
        supabase
          .from("diagnosticos")
          .select("participante_id, pilar_id, nota")
          .in("participante_id", partIds),
        supabase
          .from("compromissos")
          .select("id, participante_id, pilar_id, acao, criado_em")
          .in("participante_id", partIds)
          .order("criado_em", { ascending: false }),
      ]);
      diags = d || [];
      comps = c || [];
    }
    setSnap({
      participantes: parts || [],
      diagnosticos: diags,
      compromissos: comps,
    });
    setLoading(false);
  }

  useEffect(() => {
    load();
    const supabase = supabasePublic();

    const channel = supabase
      .channel(`turma-${turma.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "participantes",
          filter: `turma_id=eq.${turma.id}`,
        },
        () => load()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "diagnosticos" },
        () => load()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "compromissos" },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turma.id]);

  // ===== Stats =====
  const peopleCount = snap.participantes.length;
  const commitsCount = snap.compromissos.length;

  const todasNotas = snap.diagnosticos.map((d) => d.nota);
  const mediaGeral =
    todasNotas.length > 0
      ? (todasNotas.reduce((a, b) => a + b, 0) / todasNotas.length).toFixed(1)
      : "—";

  // Pilar mais escolhido (compromissos)
  const escolhasCount: Record<number, number> = {};
  snap.compromissos.forEach((c) => {
    escolhasCount[c.pilar_id] = (escolhasCount[c.pilar_id] || 0) + 1;
  });
  const pilarMaisEscolhidoEntry = Object.entries(escolhasCount).sort(
    (a, b) => b[1] - a[1]
  )[0];
  const pilarMaisEscolhido = pilarMaisEscolhidoEntry
    ? `#${pilarMaisEscolhidoEntry[0]}`
    : "—";

  // Rankings
  const rankingEscolhidos = Object.entries(escolhasCount)
    .map(([pid, n]) => ({ pilar: pilarById(parseInt(pid))!, n }))
    .filter((r) => r.pilar)
    .sort((a, b) => b.n - a.n);

  // Diagnosticos: media por pilar
  const sums: Record<number, number> = {};
  const counts: Record<number, number> = {};
  snap.diagnosticos.forEach((d) => {
    sums[d.pilar_id] = (sums[d.pilar_id] || 0) + d.nota;
    counts[d.pilar_id] = (counts[d.pilar_id] || 0) + 1;
  });
  const medias = Object.keys(sums).map((pid) => ({
    pilar: pilarById(parseInt(pid))!,
    avg: sums[parseInt(pid)] / counts[parseInt(pid)],
  }));
  const fortes = [...medias].sort((a, b) => b.avg - a.avg).slice(0, 5);
  const fracos = [...medias].sort((a, b) => a.avg - b.avg).slice(0, 5);

  // Map participante_id -> nome
  const nomeMap = new Map(snap.participantes.map((p) => [p.id, p.nome]));

  return (
    <main className="app-wrap">
      <header className="text-center mb-7 pb-5 border-b-2 border-accent">
        <div className="text-[11px] tracking-[3px] uppercase text-accent font-bold mb-2">
          {turma.cliente_nome}
        </div>
        <h1 className="text-2xl sm:text-3xl text-primary font-bold leading-tight mb-1">
          Mural ao vivo
        </h1>
        <div className="text-sm text-muted italic">
          Pilares + Cultura · atualizando em tempo real
          {turma.encerrada && " · TURMA ENCERRADA"}
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
        <Stat num={peopleCount} label="Pessoas" />
        <Stat num={commitsCount} label="Compromissos" />
        <Stat num={mediaGeral} label="Média geral" />
        <Stat num={pilarMaisEscolhido} label="Pilar mais escolhido" />
      </div>

      {/* Ranking pilares mais escolhidos */}
      <Section title="Pilares mais escolhidos pela equipe">
        {rankingEscolhidos.length === 0 ? (
          <Empty>Aguardando compromissos...</Empty>
        ) : (
          <RankingList
            rows={rankingEscolhidos.map((r) => ({
              label: `${r.pilar.id}. ${r.pilar.nome}`,
              valueText: String(r.n),
              fillPct:
                (r.n / Math.max(...rankingEscolhidos.map((x) => x.n))) * 100,
            }))}
          />
        )}
      </Section>

      {/* Mais fortes */}
      <Section title="Pilares mais fortes (autoavaliação)">
        {fortes.length === 0 ? (
          <Empty>Aguardando diagnósticos...</Empty>
        ) : (
          <RankingList
            rows={fortes.map((r) => ({
              label: `${r.pilar.id}. ${r.pilar.nome}`,
              valueText: r.avg.toFixed(1),
              fillPct: (r.avg / 5) * 100,
            }))}
          />
        )}
      </Section>

      {/* Mais fracos */}
      <Section title="Pilares com mais espaço pra crescer">
        {fracos.length === 0 ? (
          <Empty>Aguardando diagnósticos...</Empty>
        ) : (
          <RankingList
            rows={fracos.map((r) => ({
              label: `${r.pilar.id}. ${r.pilar.nome}`,
              valueText: r.avg.toFixed(1),
              fillPct: (r.avg / 5) * 100,
            }))}
          />
        )}
      </Section>

      {/* Lista compromissos */}
      <Section title="Compromissos da equipe">
        {snap.compromissos.length === 0 ? (
          <Empty>Os compromissos aparecem aqui em tempo real.</Empty>
        ) : (
          <div>
            {snap.compromissos.map((c) => {
              const pilar = pilarById(c.pilar_id);
              const nome = nomeMap.get(c.participante_id) || "Participante";
              return (
                <div
                  key={c.id}
                  className="card p-3.5 mb-2.5 border-l-4 border-accent animate-slide-in"
                >
                  {!turma.mural_anonimo && (
                    <div className="font-bold text-primary text-[15px] mb-1">
                      {nome.split(" ")[0]}
                    </div>
                  )}
                  <span className="inline-block bg-accent-light text-primary text-[11px] font-bold uppercase tracking-wider rounded-xl px-2.5 py-0.5 mb-2">
                    Pilar {pilar?.id} · {pilar?.nome}
                  </span>
                  <div className="text-ink text-sm leading-relaxed">{c.acao}</div>
                </div>
              );
            })}
          </div>
        )}
      </Section>

      {loading && (
        <div className="text-center text-muted italic mt-6 text-sm">
          Carregando...
        </div>
      )}
    </main>
  );
}

function Stat({ num, label }: { num: number | string; label: string }) {
  return (
    <div className="card p-3.5 text-center">
      <div className="text-2xl sm:text-3xl font-bold text-primary leading-none">
        {num}
      </div>
      <div className="text-[11px] text-muted uppercase tracking-wider mt-1">
        {label}
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      <h3 className="text-sm text-primary uppercase tracking-wider font-bold mb-3 pb-1.5 border-b border-accent-light">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-center py-7 px-5 text-muted italic">{children}</div>
  );
}

function RankingList({
  rows,
}: {
  rows: { label: string; valueText: string; fillPct: number }[];
}) {
  return (
    <div className="card p-3.5">
      {rows.map((r, i) => (
        <div
          key={i}
          className="flex items-center gap-2.5 py-2 border-b border-accent-light last:border-b-0"
        >
          <div className="flex-1 text-[13px] text-ink font-bold">{r.label}</div>
          <div className="flex-[2] h-2 bg-accent-light rounded overflow-hidden">
            <div
              className="h-full rounded transition-all"
              style={{
                width: `${r.fillPct}%`,
                background: "linear-gradient(90deg, #D4A574, #7B3F00)",
              }}
            />
          </div>
          <div className="text-xs text-muted font-bold min-w-[28px] text-right">
            {r.valueText}
          </div>
        </div>
      ))}
    </div>
  );
}
