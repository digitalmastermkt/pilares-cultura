export default function NotFound() {
  return (
    <main className="app-wrap">
      <div className="card p-8 text-center">
        <h1 className="text-2xl text-primary font-bold mb-3">Turma não encontrada</h1>
        <p className="text-muted">
          O link que você acessou não corresponde a nenhuma turma ativa. Confirme com o palestrante.
        </p>
      </div>
    </main>
  );
}
