export default function NotFound() {
  return (
    <main className="app-wrap">
      <div className="card p-8 text-center">
        <h1 className="font-heading text-2xl text-paper-50 mb-3">
          Turma não encontrada
        </h1>
        <p className="text-paper-400 leading-relaxed">
          O link que você acessou não corresponde a nenhuma turma ativa. Confirme com o palestrante.
        </p>
      </div>
    </main>
  );
}
