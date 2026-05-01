"use client";

// Componente client: 4 telas (cadastro, diagnostico, compromisso, resultado).
// Salva via API rota /api/participantes (server-side com service_role,
// para evitar exigir muitas policies anon de update/upsert).

import { useEffect, useState } from "react";
import { PILARES, pilarById } from "@/lib/pilares";
import { maskPhone, isValidPhone, unmaskPhone } from "@/lib/phone";

type Turma = {
  id: string;
  slug: string;
  cliente_nome: string;
  mural_anonimo: boolean;
  encerrada: boolean;
};

type Step = "cadastro" | "diagnostico" | "compromisso" | "resultado";

type ResultadoData = {
  participante_id: string;
  diag: Record<number, number>;
  compromisso: { pilar_id: number; acao: string };
};

export default function ParticipanteApp({ turma }: { turma: Turma }) {
  const [step, setStep] = useState<Step>("cadastro");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [participanteId, setParticipanteId] = useState<string | null>(null);
  const [diag, setDiag] = useState<Record<number, number>>({});
  const [pilarEscolhido, setPilarEscolhido] = useState<number | null>(null);
  const [acao, setAcao] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [resultado, setResultado] = useState<ResultadoData | null>(null);

  // Bloqueio se turma encerrada
  if (turma.encerrada) {
    return (
      <main className="app-wrap">
        <Header turma={turma} />
        <div className="card p-8 text-center">
          <h2 className="text-2xl text-primary font-bold mb-3">Esta turma foi encerrada</h2>
          <p className="text-muted">
            Os participantes desta turma não estão mais sendo cadastrados.
          </p>
        </div>
      </main>
    );
  }

  // ===== CADASTRO =====
  async function handleCadastro() {
    setErro("");
    if (nome.trim().length < 2) {
      setErro("Digite seu nome.");
      return;
    }
    if (!isValidPhone(telefone)) {
      setErro("Telefone invalido. Use formato (XX) 9XXXX-XXXX.");
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/participantes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turma_id: turma.id,
          nome: nome.trim(),
          telefone: unmaskPhone(telefone),
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Falha ao cadastrar");
      setParticipanteId(j.id);
      setStep("diagnostico");
    } catch (e: any) {
      setErro(e?.message || "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  // ===== DIAGNOSTICO =====
  async function handleDiagnostico() {
    setErro("");
    if (Object.keys(diag).length !== 10) {
      setErro("Avalie todos os 10 pilares.");
      return;
    }
    if (!participanteId) return;
    setLoading(true);
    try {
      const r = await fetch("/api/participantes/diagnostico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participante_id: participanteId, diag }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Falha ao salvar diagnostico");
      setStep("compromisso");
    } catch (e: any) {
      setErro(e?.message || "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  // ===== COMPROMISSO =====
  async function handleCompromisso() {
    setErro("");
    if (!pilarEscolhido) {
      setErro("Escolha um pilar.");
      return;
    }
    if (acao.trim().length < 10) {
      setErro("Descreva sua acao com pelo menos 10 caracteres.");
      return;
    }
    if (!participanteId) return;
    setLoading(true);
    try {
      const r = await fetch("/api/participantes/compromisso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participante_id: participanteId,
          pilar_id: pilarEscolhido,
          acao: acao.trim(),
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Falha ao enviar compromisso");
      setResultado({
        participante_id: participanteId,
        diag,
        compromisso: { pilar_id: pilarEscolhido, acao: acao.trim() },
      });
      setStep("resultado");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) {
      setErro(e?.message || "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-wrap">
      <Header turma={turma} />

      {step === "cadastro" && (
        <Tela1Cadastro
          nome={nome}
          setNome={setNome}
          telefone={telefone}
          setTelefone={(v) => setTelefone(maskPhone(v))}
          loading={loading}
          erro={erro}
          onSubmit={handleCadastro}
        />
      )}

      {step === "diagnostico" && (
        <Tela2Diagnostico
          nome={nome}
          diag={diag}
          setDiag={setDiag}
          loading={loading}
          erro={erro}
          onSubmit={handleDiagnostico}
        />
      )}

      {step === "compromisso" && (
        <Tela3Compromisso
          pilarEscolhido={pilarEscolhido}
          setPilarEscolhido={setPilarEscolhido}
          acao={acao}
          setAcao={setAcao}
          loading={loading}
          erro={erro}
          onSubmit={handleCompromisso}
        />
      )}

      {step === "resultado" && resultado && (
        <Tela4Resultado nome={nome} resultado={resultado} />
      )}
    </main>
  );
}

// ============== HEADER ==============
function Header({ turma }: { turma: Turma }) {
  return (
    <header className="text-center mb-7 pb-5 border-b-2 border-accent">
      <div className="text-[11px] tracking-[3px] uppercase text-accent font-bold mb-2">
        {turma.cliente_nome}
      </div>
      <h1 className="text-2xl sm:text-3xl text-primary font-bold leading-tight mb-1">
        Pilares + Cultura
      </h1>
      <div className="text-sm text-muted italic">
        Sessão de Aplicação · Master Point Cursos
      </div>
    </header>
  );
}

// ============== TELA 1: CADASTRO ==============
function Tela1Cadastro(props: {
  nome: string;
  setNome: (v: string) => void;
  telefone: string;
  setTelefone: (v: string) => void;
  loading: boolean;
  erro: string;
  onSubmit: () => void;
}) {
  return (
    <section className="animate-fade-in">
      <div className="card p-5 mb-5 border-l-4 border-accent">
        <h2 className="text-xl text-primary font-bold mb-2">Identifique-se</h2>
        <p className="text-base text-ink mb-2">
          Antes de começar, deixe seu <strong className="text-primary">nome</strong> e{" "}
          <strong className="text-primary">telefone</strong>.
        </p>
        <p className="text-sm text-muted italic">
          Seu telefone não aparece no mural. Serve só para você reabrir seu diagnóstico.
        </p>
      </div>

      <div className="card p-4 mb-4">
        <label className="block text-xs text-muted mb-2 uppercase tracking-wider font-bold">
          Seu nome completo
        </label>
        <input
          type="text"
          className="input-base"
          placeholder="Ex: Maria Silva"
          maxLength={60}
          value={props.nome}
          onChange={(e) => props.setNome(e.target.value)}
          autoComplete="name"
        />
      </div>

      <div className="card p-4 mb-4">
        <label className="block text-xs text-muted mb-2 uppercase tracking-wider font-bold">
          Telefone (com DDD)
        </label>
        <input
          type="tel"
          className="input-base"
          placeholder="(11) 99999-9999"
          inputMode="numeric"
          value={props.telefone}
          onChange={(e) => props.setTelefone(e.target.value)}
          autoComplete="tel"
        />
      </div>

      {props.erro && <ErroBox msg={props.erro} />}

      <div className="text-center mt-6">
        <button
          className="btn-primary"
          disabled={props.loading}
          onClick={props.onSubmit}
        >
          {props.loading ? "Aguarde..." : "Começar diagnóstico →"}
        </button>
      </div>
    </section>
  );
}

// ============== TELA 2: DIAGNOSTICO ==============
function Tela2Diagnostico(props: {
  nome: string;
  diag: Record<number, number>;
  setDiag: (d: Record<number, number>) => void;
  loading: boolean;
  erro: string;
  onSubmit: () => void;
}) {
  const respondidos = Object.keys(props.diag).length;
  const pct = (respondidos / 10) * 100;

  return (
    <section className="animate-fade-in">
      <div className="card p-5 mb-5 border-l-4 border-accent">
        <h2 className="text-xl text-primary font-bold mb-2">
          Olá, {props.nome.split(" ")[0]}. Como você está em cada pilar?
        </h2>
        <p className="text-base text-ink mb-2">
          Para cada um dos 10 pilares, marque{" "}
          <strong className="text-primary">onde você está hoje</strong>: 1 = mal, 5 = sou referência.
        </p>
        <p className="text-sm text-muted italic">
          Não tem resposta certa. Só tem resposta sincera. Esse diagnóstico é seu.
        </p>
      </div>

      <div className="sticky top-0 z-10 bg-cream py-3 -mx-4 px-4 mb-4 border-b border-accent-light">
        <div className="h-1.5 bg-accent-light rounded overflow-hidden">
          <div
            className="h-full transition-all"
            style={{
              width: `${pct}%`,
              background: "linear-gradient(90deg, #D4A574, #7B3F00)",
            }}
          />
        </div>
        <div className="text-xs text-muted mt-1.5 text-center font-bold uppercase tracking-wider">
          {respondidos} de 10 respondidos
        </div>
      </div>

      <div>
        {PILARES.map((pl) => {
          const nota = props.diag[pl.id];
          return (
            <div
              key={pl.id}
              className={`card p-4 mb-3.5 ${
                nota ? "border-l-4 border-success" : ""
              }`}
            >
              <div className="flex items-start gap-3 mb-3.5">
                <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {pl.id}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-primary text-[15px] mb-0.5">
                    {pl.nome}
                  </div>
                  <div className="text-xs text-muted italic leading-snug">
                    {pl.desc}
                  </div>
                </div>
              </div>
              <div className="flex gap-1.5 justify-between">
                {[1, 2, 3, 4, 5].map((n) => {
                  const sel = nota === n;
                  return (
                    <button
                      key={n}
                      onClick={() => props.setDiag({ ...props.diag, [pl.id]: n })}
                      className={[
                        "flex-1 aspect-square rounded-lg font-bold text-lg border-2 transition-all",
                        sel
                          ? "bg-primary text-white border-primary shadow-strong"
                          : "bg-cream text-muted border-accent-light",
                      ].join(" ")}
                      aria-label={`Pilar ${pl.id} nota ${n}`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] text-muted mt-1.5 uppercase tracking-wider">
                <span>Mal</span>
                <span>Referência</span>
              </div>
            </div>
          );
        })}
      </div>

      {props.erro && <ErroBox msg={props.erro} />}

      <div className="text-center mt-6">
        <button
          className="btn-primary"
          disabled={props.loading || respondidos !== 10}
          onClick={props.onSubmit}
        >
          {props.loading
            ? "Aguarde..."
            : respondidos === 10
            ? "Avançar para o compromisso →"
            : `Faltam ${10 - respondidos} pilares`}
        </button>
      </div>
    </section>
  );
}

// ============== TELA 3: COMPROMISSO ==============
function Tela3Compromisso(props: {
  pilarEscolhido: number | null;
  setPilarEscolhido: (n: number) => void;
  acao: string;
  setAcao: (s: string) => void;
  loading: boolean;
  erro: string;
  onSubmit: () => void;
}) {
  return (
    <section className="animate-fade-in">
      <div className="card p-5 mb-5">
        <h2 className="text-primary text-lg font-bold mb-1.5">
          Meu compromisso das próximas 4 semanas
        </h2>
        <p className="text-muted text-sm italic mb-5">
          Escolha um pilar e escreva uma ação concreta.
        </p>

        <label className="block text-xs text-primary font-bold uppercase tracking-wider mb-2">
          1. Qual pilar você vai focar?
        </label>
        <p className="text-xs text-muted italic mb-3">
          Escolha apenas um. O que mais vai impactar seu trabalho.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-5">
          {PILARES.map((pl) => {
            const sel = props.pilarEscolhido === pl.id;
            return (
              <button
                key={pl.id}
                onClick={() => props.setPilarEscolhido(pl.id)}
                className={[
                  "text-left text-sm py-2.5 px-3 rounded-lg border-2 transition-all",
                  sel
                    ? "bg-primary text-white border-primary"
                    : "bg-cream text-ink border-accent-light",
                ].join(" ")}
              >
                <strong>{pl.id}.</strong> {pl.nome}
              </button>
            );
          })}
        </div>

        <label className="block text-xs text-primary font-bold uppercase tracking-wider mb-2">
          2. Qual ação concreta?
        </label>
        <p className="text-xs text-muted italic mb-3">
          Não vale &ldquo;ser melhor&rdquo;. Tem que ser específico — o que você VAI fazer.
        </p>
        <textarea
          className="input-base resize-y min-h-[100px]"
          placeholder="Ex: Vou chegar 10 minutos antes todos os dias da próxima semana."
          maxLength={280}
          value={props.acao}
          onChange={(e) => props.setAcao(e.target.value)}
        />

        <div className="bg-accent-light text-ink text-sm rounded-lg p-3.5 mt-3">
          <strong className="text-primary">Exemplos de ação concreta:</strong>
          <ul className="list-none p-0 mt-1.5">
            {[
              "Vou chegar 10 minutos antes todos os dias",
              "Vou tirar a primeira hora do dia sem celular",
              "Vou ajudar o colega quando vir ele apertado",
              "Vou perguntar como vai o cliente antes de cobrar",
            ].map((ex, i) => (
              <li key={i} className="pl-3 relative mt-1">
                <span className="absolute left-0 text-accent font-bold">→</span>
                {ex}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {props.erro && <ErroBox msg={props.erro} />}

      <div className="text-center mt-6">
        <button
          className="btn-primary"
          disabled={
            props.loading || !props.pilarEscolhido || props.acao.trim().length < 10
          }
          onClick={props.onSubmit}
        >
          {props.loading ? "Enviando..." : "Enviar meu compromisso"}
        </button>
      </div>
    </section>
  );
}

// ============== TELA 4: RESULTADO ==============
function Tela4Resultado({
  nome,
  resultado,
}: {
  nome: string;
  resultado: ResultadoData;
}) {
  const compPilar = pilarById(resultado.compromisso.pilar_id);
  const notas = Object.entries(resultado.diag).map(([pid, n]) => ({
    pilar: pilarById(parseInt(pid))!,
    nota: n,
  }));
  notas.sort((a, b) => a.pilar.id - b.pilar.id);

  const media =
    notas.reduce((acc, x) => acc + x.nota, 0) / Math.max(1, notas.length);
  const fortes = [...notas].sort((a, b) => b.nota - a.nota).slice(0, 3);
  const fracos = [...notas].sort((a, b) => a.nota - b.nota).slice(0, 3);

  return (
    <section className="animate-fade-in">
      <div className="card p-5 mb-5 border-l-4 border-success">
        <div className="text-[11px] tracking-[3px] uppercase text-success font-bold mb-2">
          ✓ ENVIADO
        </div>
        <h2 className="text-2xl text-primary font-bold mb-2">
          Pronto, {nome.split(" ")[0]}.
        </h2>
        <p className="text-ink">
          Seu diagnóstico e compromisso foram registrados. Esta tela é{" "}
          <strong className="text-primary">só para você</strong> — não vai aparecer no mural.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-5">
        <div className="card p-3.5 text-center">
          <div className="text-3xl font-bold text-primary leading-none">
            {media.toFixed(1)}
          </div>
          <div className="text-[11px] text-muted uppercase tracking-wider mt-1">
            Sua média
          </div>
        </div>
        <div className="card p-3.5 text-center">
          <div className="text-3xl font-bold text-primary leading-none">
            #{compPilar?.id}
          </div>
          <div className="text-[11px] text-muted uppercase tracking-wider mt-1">
            Pilar focado
          </div>
        </div>
        <div className="card p-3.5 text-center col-span-2 sm:col-span-1">
          <div className="text-3xl font-bold text-primary leading-none">
            {notas.filter((n) => n.nota >= 4).length}
          </div>
          <div className="text-[11px] text-muted uppercase tracking-wider mt-1">
            Pilares fortes (4+)
          </div>
        </div>
      </div>

      <div className="card p-5 mb-5">
        <h3 className="text-sm text-primary uppercase tracking-wider font-bold mb-3 pb-1.5 border-b border-accent-light">
          Suas notas nos 10 pilares
        </h3>
        <div className="space-y-2">
          {notas.map(({ pilar, nota }) => (
            <div
              key={pilar.id}
              className="flex items-center gap-3 py-1.5 border-b border-accent-light last:border-b-0"
            >
              <div className="bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">
                {pilar.id}
              </div>
              <div className="flex-1 text-sm text-ink font-bold">{pilar.nome}</div>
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
      </div>

      <div className="card p-5 mb-5">
        <h3 className="text-sm text-primary uppercase tracking-wider font-bold mb-3 pb-1.5 border-b border-accent-light">
          Mais fortes
        </h3>
        <ul className="space-y-1 text-sm">
          {fortes.map((f) => (
            <li key={f.pilar.id} className="flex justify-between">
              <span>
                {f.pilar.id}. {f.pilar.nome}
              </span>
              <span className="font-bold text-success">{f.nota}</span>
            </li>
          ))}
        </ul>
        <h3 className="text-sm text-primary uppercase tracking-wider font-bold mt-5 mb-3 pb-1.5 border-b border-accent-light">
          Com mais espaço pra crescer
        </h3>
        <ul className="space-y-1 text-sm">
          {fracos.map((f) => (
            <li key={f.pilar.id} className="flex justify-between">
              <span>
                {f.pilar.id}. {f.pilar.nome}
              </span>
              <span className="font-bold text-primary">{f.nota}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card p-5 border-l-4 border-accent">
        <div className="text-[11px] tracking-[3px] uppercase text-accent font-bold mb-2">
          MEU COMPROMISSO
        </div>
        <div className="text-base font-bold text-primary mb-1.5">
          Pilar {compPilar?.id} · {compPilar?.nome}
        </div>
        <div className="text-base text-ink leading-relaxed">
          {resultado.compromisso.acao}
        </div>
      </div>

      <p className="text-xs text-muted italic text-center mt-6">
        Movimento gera resultado.
      </p>
    </section>
  );
}

// ============== ERRO ==============
function ErroBox({ msg }: { msg: string }) {
  return (
    <div className="bg-[#fde0e0] border border-[#b00020] text-[#b00020] rounded-lg p-3 mt-3 text-sm">
      {msg}
    </div>
  );
}
