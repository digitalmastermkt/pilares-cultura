// Landing simples: nao listamos turmas em publico.
// Salatiel acessa /admin; participantes recebem URL /t/[slug].

export default function HomePage() {
  return (
    <main className="app-wrap">
      <header className="text-center mb-8 pb-6 border-b-2 border-accent">
        <div className="text-[11px] tracking-[3px] uppercase text-accent font-bold mb-2">
          MASTER POINT CURSOS
        </div>
        <h1 className="text-3xl text-primary font-bold mb-1">Pilares + Cultura</h1>
        <div className="text-sm text-muted italic">
          Dinâmica de aplicação · Salatiel Batista
        </div>
      </header>

      <div className="card p-5 mb-5 border-l-4 border-accent">
        <h2 className="text-primary text-xl font-bold mb-2">Bem-vindo</h2>
        <p className="text-base text-ink mb-2">
          Esta ferramenta é usada durante palestras presenciais. Cada palestra é uma
          <strong className="text-primary"> turma</strong> com link próprio.
        </p>
        <p className="text-sm text-muted italic">
          Se você está procurando o seu link, peça ao palestrante o QR code da sua turma.
        </p>
      </div>

      <div className="text-center mt-8">
        <a
          href="/admin"
          className="text-sm text-muted italic underline hover:text-primary transition-colors"
        >
          Área do palestrante →
        </a>
      </div>
    </main>
  );
}
