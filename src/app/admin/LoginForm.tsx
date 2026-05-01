"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [pw, setPw] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setLoading(true);
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error || "Senha incorreta");
      }
      router.push("/admin/turmas");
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
        Senha
      </label>
      <input
        type="password"
        className="input-base mb-4"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        autoFocus
      />
      {erro && <div className="error-box mb-4">{erro}</div>}
      <button className="btn-primary" disabled={loading}>
        {loading ? "Aguarde..." : "Entrar"}
      </button>
    </form>
  );
}
