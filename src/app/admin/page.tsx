// /admin — login (form). Se ja autenticado, redireciona pra /admin/turmas.
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import LoginForm from "./LoginForm";

export default function AdminLoginPage() {
  if (isAdminAuthenticated()) redirect("/admin/turmas");
  return (
    <main className="app-wrap">
      <header className="text-center mb-8 pb-6 border-b border-ink-700">
        <div className="overline mb-3 text-teal-500">
          Área restrita
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl text-paper-50 leading-tight mb-1">
          Pilares + Cultura
        </h1>
        <div className="text-sm text-paper-400">Painel do palestrante</div>
      </header>

      <div className="card p-6 max-w-md mx-auto">
        <h2 className="font-heading text-lg text-paper-50 mb-4">Entrar</h2>
        <LoginForm />
      </div>
    </main>
  );
}
