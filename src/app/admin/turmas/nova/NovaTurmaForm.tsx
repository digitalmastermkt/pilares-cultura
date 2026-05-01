"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NovaTurmaForm() {
  const [clienteNome, setClienteNome] = useState("");
  const [muralAnonimo, setMuralAnonimo] = useState(false);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    if (clienteNome.trim().length < 2) {
      setErro("Digite o nome do cliente.");
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/admin/turmas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente_nome: clienteNome.trim(),
          mural_anonimo: muralAnonimo,
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Erro");
      router.push(`/admin/turmas/${j.slug}`);
      router.refresh();
    } catch (e: any) {
      setErro(e?.message || "Erro");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <label className="block text-xs text-paper-400 mb-2 font-medium">
        Nome do cliente / empresa
      </label>
      <input
        type="text"
        className="input-base mb-5"
        placeholder="Ex: Padaria Sabor das Massas"
        value={clienteNome}
        onChange={(e) => setClienteNome(e.target.value)}
        autoFocus
      />

      <label className="block text-xs text-paper-400 mb-2 font-medium">
        Mural
      </label>
      <div className="space-y-2 mb-6">
        <label
          className={`flex items-start gap-3 cursor-pointer p-4 rounded-xl border transition-colors ${
            !muralAnonimo
              ? "border-teal-500 bg-teal-500/5"
              : "border-ink-700 hover:border-paper-400"
          }`}
        >
          <input
            type="radio"
            name="anonimo"
            checked={!muralAnonimo}
            onChange={() => setMuralAnonimo(false)}
            className="mt-1 accent-teal-500"
          />
          <div>
            <div className="font-medium text-paper-50 text-sm">Com nome</div>
            <div className="text-xs text-paper-400 mt-0.5 leading-relaxed">
              Compromissos aparecem com o primeiro nome de quem enviou.
            </div>
          </div>
        </label>
        <label
          className={`flex items-start gap-3 cursor-pointer p-4 rounded-xl border transition-colors ${
            muralAnonimo
              ? "border-teal-500 bg-teal-500/5"
              : "border-ink-700 hover:border-paper-400"
          }`}
        >
          <input
            type="radio"
            name="anonimo"
            checked={muralAnonimo}
            onChange={() => setMuralAnonimo(true)}
            className="mt-1 accent-teal-500"
          />
          <div>
            <div className="font-medium text-paper-50 text-sm">Anônimo</div>
            <div className="text-xs text-paper-400 mt-0.5 leading-relaxed">
              Compromissos aparecem sem nome.
            </div>
          </div>
        </label>
      </div>

      {erro && <div className="error-box mb-4">{erro}</div>}

      <button className="btn-primary" disabled={loading}>
        {loading ? "Criando..." : "Criar turma"}
      </button>
    </form>
  );
}
