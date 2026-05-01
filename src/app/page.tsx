// Landing simples: nao listamos turmas em publico.
// Salatiel acessa /admin; participantes recebem URL /t/[slug].

export default function HomePage() {
  return (
    <main className="app-wrap">
      <header className="text-center mb-8 pb-6 border-b border-ink-700">
        <div className="overline mb-3 text-teal-500">
          Master Point Cursos
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl text-paper-50 mb-2">
          Pilares + Cultura
        </h1>
        <div className="text-sm text-paper-400">
          Dinâmica de aplicação · Salatiel Batista
        </div>
      </header>

      <div className="card card-accent p-5 mb-5">
        <h2 className="font-heading text-xl text-paper-50 mb-2">
          Bem-vindo
        </h2>
        <p className="text-base text-paper-50 mb-3 leading-relaxed">
          Esta ferramenta é usada durante palestras presenciais. Cada palestra é uma{" "}
          <span className="text-teal-500 font-medium">turma</span> com link próprio.
        </p>
        <p className="text-sm text-paper-400 leading-relaxed">
          Se você está procurando o seu link, peça ao palestrante o QR code da sua turma.
        </p>
      </div>

      <div className="text-center mt-10">
        <a
          href="/admin"
          className="btn-ghost"
        >
          Área do palestrante →
        </a>
      </div>
    </main>
  );
}
