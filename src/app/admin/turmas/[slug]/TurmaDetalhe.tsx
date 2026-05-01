"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { pilarById } from "@/lib/pilares";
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
  const [excluirOpen, setExcluirOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    QRCode.toDataURL(turmaUrl, {
      width: 720,
      margin: 2,
      color: { dark: "#0A0E1A", light: "#F5F1EA" },
    }).then(setQrDataUrl);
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
    <main className="app-wrap-wide">
      <div className="mb-4">
        <Link href="/admin/turmas" className="btn-ghost">
          ← Voltar
        </Link>
      </div>

      <header className="text-center mb-8 pb-6 border-b border-ink-700">
        <div className="overline mb-3 text-teal-500">
          {turma.cliente_nome}
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl text-paper-50 leading-tight mb-1">
          Turma <span className="text-paper-400">/{turma.slug}</span>
        </h1>
        <div className="text-sm text-paper-400">
          Criada em {new Date(turma.criada_em).toLocaleString("pt-BR")}
          {turma.encerrada && " · ENCERRADA"}
          {turma.mural_anonimo && " · mural anônimo"}
        </div>
      </header>

      {/* QR + URL */}
      <div className="card p-5 sm:p-6 mb-6">
        <h2 className="font-heading text-lg text-paper-50 mb-4">
          QR para projetar
        </h2>
        <div className="flex flex-col items-center">
          {qrDataUrl ? (
            <div className="bg-paper-50 rounded-2xl p-5 mb-4 w-full max-w-[360px]">
              <div className="text-center font-heading text-base text-ink-950 mb-3">
                {turma.cliente_nome}
              </div>
              <img
                src={qrDataUrl}
                alt="QR"
                className="w-full aspect-square rounded-lg"
              />
              <div className="text-center mt-3 font-mono text-xs text-ink-800">
                /t/{turma.slug}
              </div>
              <div className="text-center mt-2 text-[11px] text-ink-700">
                salatielbatista.com.br
              </div>
            </div>
          ) : (
            <div className="bg-ink-800 rounded-2xl w-full max-w-[360px] aspect-square mb-4 animate-pulse" />
          )}
          <div className="text-center text-sm text-paper-400 mb-4 break-all">
            {turmaUrl}
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            <button
              onClick={copiarLink}
              className="btn-secondary"
              style={
                copied
                  ? { background: "rgba(60,198,140,0.15)", borderColor: "#3CC68C", color: "#3CC68C" }
                  : undefined
              }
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
                className="btn-secondary"
              >
                {encerrando ? "..." : "Encerrar turma"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Stat num={peopleCount} label="Pessoas" />
        <Stat num={commitsCount} label="Compromissos" />
        <Stat num={mediaGeral} label="Média geral" />
        <Stat num={pilarMaisEscolhido} label="Pilar mais escolhido" />
      </div>

      {/* Lista de participantes (admin ve telefone) */}
      <h3 className="overline mb-4 pb-2 border-b border-ink-700">
        Participantes ({parts.length})
      </h3>
      {parts.length === 0 ? (
        <div className="card p-6 text-center text-paper-400 italic">
          Nenhum participante ainda. Quando alguém escanear o QR, aparece aqui.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {parts.map((p) => {
            const dCount = diags.filter((d) => d.participante_id === p.id).length;
            const cYes = comps.some((c) => c.participante_id === p.id);
            const tFmt = formatTel(p.telefone);
            return (
              <button
                key={p.id}
                onClick={() => setSelecionado(p.id)}
                className="card card-hover p-4 text-left"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-paper-50 text-base truncate">
                      {p.nome}
                    </div>
                    <div className="text-xs text-paper-400 mt-0.5">{tFmt}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span className={dCount === 10 ? "pill pill-success" : "pill pill-muted"}>
                      Diag {dCount}/10
                    </span>
                    <span className={cYes ? "pill pill-success" : "pill pill-muted"}>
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

      {/* Zona de risco — Excluir turma */}
      <div className="mt-16 pt-6 border-t border-ink-700 flex justify-end">
        <button
          onClick={() => setExcluirOpen(true)}
          className="btn-destructive-outline"
          aria-label="Excluir turma"
        >
          <TrashIcon />
          Excluir turma
        </button>
      </div>

      {/* Modal de exclusão por digitação */}
      {excluirOpen && (
        <ExcluirTurmaModal
          turma={turma}
          peopleCount={peopleCount}
          commitsCount={commitsCount}
          onClose={() => setExcluirOpen(false)}
          onDeleted={() => {
            // Redireciona com flash via query string
            router.push("/admin/turmas?flash=turma_excluida");
            router.refresh();
          }}
        />
      )}
    </main>
  );
}

// ============== STAT ==============
function Stat({ num, label }: { num: number | string; label: string }) {
  return (
    <div className="card p-4 text-center">
      <div className="font-heading text-3xl sm:text-4xl text-teal-500 leading-none">
        {num}
      </div>
      <div className="overline mt-2">
        {label}
      </div>
    </div>
  );
}

// ============== DRILL DOWN ==============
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
    <div
      className="fixed inset-0 z-50 bg-ink-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-ink-800 border border-ink-700 rounded-t-2xl sm:rounded-2xl shadow-elevated w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-ink-800 border-b border-ink-700 p-4 flex justify-between items-start gap-3">
          <div>
            <div className="overline text-teal-500">Participante</div>
            <h2 className="font-heading text-lg text-paper-50 mt-1">{part.nome}</h2>
            <div className="text-xs text-paper-400 mt-0.5">{formatTel(part.telefone)}</div>
          </div>
          <button onClick={onClose} className="btn-secondary flex-shrink-0">
            Fechar
          </button>
        </div>

        <div className="p-4">
          <h3 className="overline mb-4 pb-2 border-b border-ink-700">
            Diagnóstico (10 pilares)
          </h3>
          {notas.length === 0 ? (
            <div className="text-center text-paper-400 italic py-4">
              Diagnóstico não preenchido.
            </div>
          ) : (
            <div className="space-y-1 mb-6">
              {notas.map(({ pilar, nota }) => (
                <div
                  key={pilar.id}
                  className="flex items-center gap-3 py-2 border-b border-ink-700 last:border-b-0"
                >
                  <div className="bg-ink-700 text-paper-50 w-6 h-6 rounded-full flex items-center justify-center font-semibold text-xs flex-shrink-0">
                    {pilar.id}
                  </div>
                  <div className="flex-1 text-sm text-paper-50 font-medium">
                    {pilar.nome}
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={[
                          "w-3 h-3 rounded-sm",
                          n <= nota ? "bg-teal-500" : "bg-ink-700",
                        ].join(" ")}
                      />
                    ))}
                  </div>
                  <div className="font-semibold text-teal-500 text-sm w-4 text-right">
                    {nota}
                  </div>
                </div>
              ))}
            </div>
          )}

          <h3 className="overline mb-4 pb-2 border-b border-ink-700">
            Compromisso
          </h3>
          {comp ? (
            <div className="card card-accent p-4">
              <div className="text-sm font-medium text-paper-400 mb-1">
                Pilar {comp.pilar_id} · {pilarById(comp.pilar_id)?.nome}
              </div>
              <div className="font-heading text-lg text-paper-50 leading-snug">
                {comp.acao}
              </div>
              <div className="text-[11px] text-paper-400 mt-3">
                {new Date(comp.criado_em).toLocaleString("pt-BR")}
              </div>
            </div>
          ) : (
            <div className="text-center text-paper-400 italic py-4">
              Sem compromisso registrado.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============== MODAL EXCLUIR ==============
function ExcluirTurmaModal({
  turma,
  peopleCount,
  commitsCount,
  onClose,
  onDeleted,
}: {
  turma: Turma;
  peopleCount: number;
  commitsCount: number;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [confirmacao, setConfirmacao] = useState("");
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState("");

  const podeExcluir = confirmacao.trim() === turma.slug;

  async function handleExcluir() {
    if (!podeExcluir) return;
    setExcluindo(true);
    setErro("");
    try {
      const r = await fetch(
        `/api/admin/turmas/${encodeURIComponent(turma.slug)}`,
        { method: "DELETE" }
      );
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error || `Falha (${r.status})`);
      }
      onDeleted();
    } catch (e: any) {
      setErro(e?.message || "Erro inesperado");
      setExcluindo(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] bg-ink-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={() => !excluindo && onClose()}
    >
      <div
        className="bg-ink-800 border border-ink-700 rounded-2xl shadow-elevated w-full max-w-lg animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="excluir-titulo"
      >
        <div className="p-6">
          <h2
            id="excluir-titulo"
            className="font-heading text-xl text-paper-50 mb-3"
          >
            Excluir turma definitivamente?
          </h2>
          <p className="text-sm text-paper-400 leading-relaxed mb-4">
            Esta ação remove a turma e todos os dados de participantes,
            diagnósticos e compromissos. Não pode ser desfeito.
          </p>

          {(peopleCount > 0 || commitsCount > 0) && (
            <div className="bg-ink-950 border border-ink-700 rounded-lg p-3 mb-5 text-sm text-paper-50">
              Ao confirmar, serão apagados:
              <ul className="mt-2 space-y-1 text-paper-400">
                <li>• {peopleCount} participante{peopleCount === 1 ? "" : "s"}</li>
                <li>• {commitsCount} compromisso{commitsCount === 1 ? "" : "s"}</li>
              </ul>
            </div>
          )}

          <label className="block text-xs text-paper-400 mb-2 font-medium">
            Digite o slug da turma para confirmar:{" "}
            <span className="font-mono text-teal-500">{turma.slug}</span>
          </label>
          <input
            type="text"
            className={`input-base font-mono ${
              confirmacao && !podeExcluir ? "input-error" : ""
            }`}
            placeholder={turma.slug}
            value={confirmacao}
            onChange={(e) => setConfirmacao(e.target.value)}
            autoFocus
            disabled={excluindo}
            autoComplete="off"
            spellCheck={false}
          />

          {erro && <div className="error-box">{erro}</div>}

          <div className="flex gap-3 mt-6 justify-end flex-wrap">
            <button
              onClick={onClose}
              className="btn-secondary"
              disabled={excluindo}
            >
              Cancelar
            </button>
            <button
              onClick={handleExcluir}
              className="btn-destructive-solid"
              disabled={!podeExcluir || excluindo}
            >
              {excluindo ? "Excluindo..." : "Sim, excluir definitivamente"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============== ICONS ==============
function TrashIcon() {
  // Lucide Trash2 inline (sem dep extra)
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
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
