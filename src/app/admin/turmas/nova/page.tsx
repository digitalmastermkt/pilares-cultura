// /admin/turmas/nova — form criar turma
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import NovaTurmaForm from "./NovaTurmaForm";

export default function NovaTurmaPage() {
  if (!isAdminAuthenticated()) redirect("/admin");
  return (
    <main className="app-wrap">
      <header className="text-center mb-7 pb-5 border-b-2 border-accent">
        <h1 className="text-2xl text-primary font-bold leading-tight">
          Nova turma
        </h1>
        <div className="text-sm text-muted italic mt-1">
          Cada palestra é uma turma independente
        </div>
      </header>

      <div className="card p-6">
        <NovaTurmaForm />
      </div>
    </main>
  );
}
