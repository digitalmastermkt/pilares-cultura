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
      <label className="block text-xs text-muted uppercase tracking-wider font-bold mb-2">
        Nome do cliente / empresa
      </label>
      <input
        type="text"
        className="input-base mb-4"
        placeholder="Ex: Padaria Sabor das Massas"
        value={clienteNome}
        onChange={(e) => setClienteNome(e.target.value)}
        autoFocus
      />

      <label className="block text-xs text-muted uppercase tracking-wider font-bold mb-2">
        Mural
      </label>
      <div className="space-y-2 mb-5">
        <label className="flex items-center gap-2.5 cursor-pointer p-3 rounded-lg border-2 border-accent-light hover:border-accent transition">
          <input
            type="radio"
            name="anonimo"
            checked={!muralAnonimo}
            onChange={() => setMuralAnonimo(false)}
          />
          <div>
            <div className="font-bold text-ink text-sm">Com nome</div>
            <div className="text-xs text-muted">
              Compromissos aparecem com o primeiro nome de quem enviou.
            </div>
          </div>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer p-3 rounded-lg border-2 border-accent-light hover:border-accent transition">
          <input
            type="radio"
            name="anonimo"
            checked={muralAnonimo}
            onChange={() => setMuralAnonimo(true)}
          />
          <div>
            <div className="font-bold text-ink text-sm">Anônimo</div>
            <div className="text-xs text-muted">
              Compromissos aparecem sem nome.
            </div>
          </div>
        </label>
      </div>

      {erro && (
        <div className="bg-[#fde0e0] text-[#b00020] text-sm rounded p-2 mb-3 border border-[#b00020]">
          {erro}
        </div>
      )}

      <button className="btn-primary" disabled={loading}>
        {loading ? "Criando..." : "Criar turma"}
      </button>
    </form>
  );
}
