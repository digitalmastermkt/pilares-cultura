// /admin/turmas/nova — form criar turma
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import NovaTurmaForm from "./NovaTurmaForm";

export default function NovaTurmaPage() {
  if (!isAdminAuthenticated()) redirect("/admin");
  return (
    <main className="app-wrap">
      <div className="mb-4">
        <Link href="/admin/turmas" className="btn-ghost">
          ← Voltar
        </Link>
      </div>

      <header className="text-center mb-8 pb-6 border-b border-ink-700">
        <div className="overline mb-3 text-teal-500">
          Painel do palestrante
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl text-paper-50 leading-tight">
          Nova turma
        </h1>
        <div className="text-sm text-paper-400 mt-2">
          Cada palestra é uma turma independente
        </div>
      </header>

      <div className="card p-6">
        <NovaTurmaForm />
      </div>
    </main>
  );
}
