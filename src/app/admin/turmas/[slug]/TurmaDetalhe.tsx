"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { PILARES, pilarById } from "@/lib/pilares";
import { supabasePublic } from "@/lib/supabase";

type Turma = {
  id: string;
  slug: string;
  cliente_nome: string;
  mural_anonimo: boolean;
  encerrada: boolean;
  criada_em: string;
};

type Participante = {
  id: string;
  nome: string;
  telefone: string;
  criado_em: string;
};

type Diagnostico = {
  participante_id: string;
  pilar_id: number;
  nota: number;
};

type Compromisso = {
  id: string;
  participante_id: string;
  pilar_id: number;
  acao: string;
  criado_em: string;
};

export default function TurmaDetalhe({
  turma,
  turmaUrl,
}: {
  turma: Turma;
  turmaUrl: string;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [parts, setParts] = useState<Participante[]>([]);
  const [diags, setDiags] = useState<Diagnostico[]>([]);
  const [comps, setComps] = useState<Compromisso[]>([]);
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [encerrando, setEncerrando] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(turmaUrl, { width: 720, margin: 2 }).then(setQrDataUrl);
  }, [turmaUrl]);

  async function load() {
    const supabase = supabasePublic();
    const { data: ps } = await supabase
      .from("participantes")
      .select("id, nome, telefone, criado_em")
      .eq("turma_id", turma.id)
      .order("criado_em", { ascending: false });

    const partIds = (ps || []).map((p) => p.id);
    let dgs: Diagnostico[] = [];
    let cps: Compromisso[] = [];
    if (partIds.length > 0) {
      const [{ data: d }, { data: c }] = await Promise.all([
        supabase
          .from("diagnosticos")
          .select("participante_id, pilar_id, nota")
          .in("participante_id", partIds),
        supabase
          .from("compromissos")
          .select("id, participante_id, pilar_id, acao, criado_em")
          .in("participante_id", partIds),
      ]);
      dgs = (d as Diagnostico[]) || [];
      cps = (c as Compromisso[]) || [];
    }
    setParts((ps as Participante[]) || []);
    setDiags(dgs);
    setComps(cps);
  }

  useEffect(() => {
    load();
    const supabase = supabasePublic();
    const channel = supabase
      .channel(`adm-turma-${turma.id}`)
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

  // ====== Stats ======
  const peopleCount = parts.length;
  const commitsCount = comps.length;
  const allNotas = diags.map((d) => d.nota);
  const mediaGeral =
    allNotas.length > 0
      ? (allNotas.reduce((a, b) => a + b, 0) / allNotas.length).toFixed(1)
      : "—";
  const escolhasCount: Record<number, number> = {};
  comps.forEach((c) => {
    escolhasCount[c.pilar_id] = (escolhasCount[c.pilar_id] || 0) + 1;
  });
  const topEscolhido = Object.entries(escolhasCount).sort(
    (a, b) => b[1] - a[1]
  )[0];
  const pilarMaisEscolhido = topEscolhido ? `#${topEscolhido[0]}` : "—";

  // Drill-down do participante selecionado
  const selDiag = useMemo(() => {
    if (!selecionado) return null;
    const dParts = diags.filter((d) => d.participante_id === selecionado);
    const cP = comps.find((c) => c.participante_id === selecionado);
    const part = parts.find((p) => p.id === selecionado);
    return { dParts, cP, part };
  }, [selecionado, diags, comps, parts]);

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(turmaUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copie o link:", turmaUrl);
    }
  }

  async function encerrar() {
    if (!confirm("Tem certeza? Encerrar turma bloqueia novos cadastros.")) return;
    setEncerrando(true);
    try {
      const r = await fetch("/api/admin/encerrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turma_id: turma.id }),
      });
      if (!r.ok) {
        const j = await r.json();
        alert("Erro: " + (j.error || "falha"));
      } else {
        window.location.reload();
      }
    } finally {
      setEncerrando(false);
    }
  }

  return (
    <main className="app-wrap">
      <div className="mb-4">
        <Link
          href="/admin/turmas"
          className="text-xs text-muted underline hover:text-primary"
        >
          ← Voltar
        </Link>
      </div>

      <header className="text-center mb-6 pb-5 border-b-2 border-accent">
        <div className="text-[11px] tracking-[3px] uppercase text-accent font-bold mb-2">
          {turma.cliente_nome}
        </div>
        <h1 className="text-2xl text-primary font-bold leading-tight mb-1">
          Turma /{turma.slug}
        </h1>
        <div className="text-sm text-muted italic">
          Criada em {new Date(turma.criada_em).toLocaleString("pt-BR")}
          {turma.encerrada && " · ENCERRADA"}
          {turma.mural_anonimo && " · mural anônimo"}
        </div>
      </header>

      {/* QR + URL */}
      <div className="card p-5 mb-5">
        <h2 className="text-lg text-primary font-bold mb-3">
          QR para projetar
        </h2>
        <div className="flex flex-col items-center">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="QR"
              className="w-64 h-64 sm:w-80 sm:h-80 mb-4 rounded-lg border-2 border-accent-light"
            />
          ) : (
            <div className="w-64 h-64 sm:w-80 sm:h-80 mb-4 bg-cream rounded-lg" />
          )}
          <div className="text-center text-sm text-muted mb-3 break-all">
            {turmaUrl}
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            <button
              onClick={copiarLink}
              className="btn-secondary"
              style={{ background: copied ? "#2D6A4F" : "transparent", color: copied ? "white" : undefined, borderColor: copied ? "#2D6A4F" : undefined }}
            >
              {copied ? "✓ Copiado" : "Copiar link"}
            </button>
            <a
              href={turmaUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              Abrir
            </a>
            <a
              href={`/t/${turma.slug}/mural`}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              Mural público
            </a>
            {!turma.encerrada && (
              <button
                onClick={encerrar}
                disabled={encerrando}
                className="btn-danger"
                style={{ fontSize: 12, padding: "8px 14px" }}
              >
                {encerrando ? "..." : "Encerrar turma"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        <Stat num={peopleCount} label="Pessoas" />
        <Stat num={commitsCount} label="Compromissos" />
        <Stat num={mediaGeral} label="Média geral" />
        <Stat num={pilarMaisEscolhido} label="Pilar mais escolhido" />
      </div>

      {/* Lista de participantes (admin ve telefone) */}
      <h3 className="text-sm text-primary uppercase tracking-wider font-bold mb-3 pb-1.5 border-b border-accent-light">
        Participantes ({parts.length})
      </h3>
      {parts.length === 0 ? (
        <div className="card p-6 text-center text-muted italic">
          Nenhum participante ainda. Quando alguém escanear o QR, aparece aqui.
        </div>
      ) : (
        <div className="space-y-2 mb-5">
          {parts.map((p) => {
            const dCount = diags.filter((d) => d.participante_id === p.id).length;
            const cYes = comps.some((c) => c.participante_id === p.id);
            const tFmt = formatTel(p.telefone);
            return (
              <button
                key={p.id}
                onClick={() => setSelecionado(p.id)}
                className="card p-3.5 w-full text-left hover:shadow-strong transition"
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <div className="font-bold text-primary text-base">
                      {p.nome}
                    </div>
                    <div className="text-xs text-muted">{tFmt}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1 text-[10px] uppercase tracking-wider">
                    <span
                      className={
                        dCount === 10
                          ? "bg-success text-white px-2 py-0.5 rounded font-bold"
                          : "bg-accent-light text-muted px-2 py-0.5 rounded font-bold"
                      }
                    >
                      Diagnóstico {dCount}/10
                    </span>
                    <span
                      className={
                        cYes
                          ? "bg-success text-white px-2 py-0.5 rounded font-bold"
                          : "bg-accent-light text-muted px-2 py-0.5 rounded font-bold"
                      }
                    >
                      {cYes ? "Compromisso ✓" : "Sem compromisso"}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Drill-down */}
      {selDiag && selDiag.part && (
        <DrillDown
          part={selDiag.part}
          diags={selDiag.dParts}
          comp={selDiag.cP}
          onClose={() => setSelecionado(null)}
        />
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

function DrillDown({
  part,
  diags,
  comp,
  onClose,
}: {
  part: Participante;
  diags: Diagnostico[];
  comp: Compromisso | undefined;
  onClose: () => void;
}) {
  const notas = diags
    .map((d) => ({ pilar: pilarById(d.pilar_id)!, nota: d.nota }))
    .filter((x) => x.pilar)
    .sort((a, b) => a.pilar.id - b.pilar.id);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-paper rounded-t-2xl sm:rounded-2xl shadow-strong w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-paper border-b border-accent-light p-4 flex justify-between items-center">
          <div>
            <div className="text-[11px] tracking-[3px] uppercase text-accent font-bold">
              PARTICIPANTE
            </div>
            <h2 className="text-lg text-primary font-bold">{part.nome}</h2>
            <div className="text-xs text-muted">{formatTel(part.telefone)}</div>
          </div>
          <button onClick={onClose} className="btn-secondary">
            Fechar
          </button>
        </div>

        <div className="p-4">
          <h3 className="text-sm text-primary uppercase tracking-wider font-bold mb-3 pb-1.5 border-b border-accent-light">
            Diagnóstico (10 pilares)
          </h3>
          {notas.length === 0 ? (
            <div className="text-center text-muted italic py-4">
              Diagnóstico não preenchido.
            </div>
          ) : (
            <div className="space-y-2 mb-5">
              {notas.map(({ pilar, nota }) => (
                <div
                  key={pilar.id}
                  className="flex items-center gap-2.5 py-1.5 border-b border-accent-light last:border-b-0"
                >
                  <div className="bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {pilar.id}
                  </div>
                  <div className="flex-1 text-sm text-ink font-bold">
                    {pilar.nome}
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={[
                          "w-3 h-3 rounded-sm",
                          n <= nota ? "bg-primary" : "bg-accent-light",
                        ].join(" ")}
                      />
                    ))}
                  </div>
                  <div className="font-bold text-primary text-sm w-4 text-right">
                    {nota}
                  </div>
                </div>
              ))}
            </div>
          )}

          <h3 className="text-sm text-primary uppercase tracking-wider font-bold mb-3 pb-1.5 border-b border-accent-light">
            Compromisso
          </h3>
          {comp ? (
            <div className="card p-4 border-l-4 border-accent">
              <div className="text-base font-bold text-primary mb-1">
                Pilar {comp.pilar_id} · {pilarById(comp.pilar_id)?.nome}
              </div>
              <div className="text-base text-ink leading-relaxed">
                {comp.acao}
              </div>
              <div className="text-[11px] text-muted mt-2">
                {new Date(comp.criado_em).toLocaleString("pt-BR")}
              </div>
            </div>
          ) : (
            <div className="text-center text-muted italic py-4">
              Sem compromisso registrado.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatTel(t: string) {
  const d = (t || "").replace(/\D/g, "");
  if (d.length === 11) {
    return `(${d.substring(0, 2)}) ${d.substring(2, 7)}-${d.substring(7, 11)}`;
  }
  if (d.length === 10) {
    return `(${d.substring(0, 2)}) ${d.substring(2, 6)}-${d.substring(6, 10)}`;
  }
  return t || "—";
}
