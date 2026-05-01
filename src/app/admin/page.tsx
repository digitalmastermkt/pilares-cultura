// /admin — login (form). Se ja autenticado, redireciona pra /admin/turmas.
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import LoginForm from "./LoginForm";

export default function AdminLoginPage() {
  if (isAdminAuthenticated()) redirect("/admin/turmas");
  return (
    <main className="app-wrap">
      <header className="text-center mb-7 pb-5 border-b-2 border-accent">
        <div className="text-[11px] tracking-[3px] uppercase text-accent font-bold mb-2">
          ÁREA RESTRITA
        </div>
        <h1 className="text-2xl text-primary font-bold leading-tight mb-1">
          Pilares + Cultura
        </h1>
        <div className="text-sm text-muted italic">Painel do palestrante</div>
      </header>

      <div className="card p-6 max-w-md mx-auto">
        <h2 className="text-lg text-primary font-bold mb-4">Entrar</h2>
        <LoginForm />
      </div>
    </main>
  );
}
