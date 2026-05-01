// 10 Pilares da dinamica Pilares + Cultura — fonte: HTML de referencia (Master Point Cursos / GPMV).
// IDs sao fixos (1..10). Nunca mudar a ordem nem renumerar — usado em FK em diagnosticos/compromissos.

export type Pilar = {
  id: number;
  nome: string;
  desc: string;
};

export const PILARES: ReadonlyArray<Pilar> = [
  { id: 1, nome: "Cumprir com o combinado", desc: "Faço o que prometi, no prazo combinado" },
  { id: 2, nome: "Modo 110%", desc: "Entrego mais do que o mínimo, com vontade" },
  { id: 3, nome: "Melhora contínua", desc: "Estou sempre buscando aprender e melhorar" },
  { id: 4, nome: "Contribuir para crescer", desc: "Ajudo o colega, não fico só no meu" },
  { id: 5, nome: "Consistência (5C’s)", desc: "Começo, continuo, concluo, comemoro e cresço" },
  { id: 6, nome: "Entusiasmo + Conhecimento", desc: "Tenho gosto pelo que faço E sei o que faço" },
  { id: 7, nome: "Corpo e mente flexível", desc: "Cuido da minha saúde e da minha cabeça" },
  { id: 8, nome: "Aprender e desaprender", desc: "Aceito que algumas coisas precisam mudar" },
  { id: 9, nome: "Ser exemplo", desc: "Meu comportamento mostra antes da minha boca falar" },
  { id: 10, nome: "Princípios e valores", desc: "Tenho uma linha que não cruzo, mesmo sob pressão" },
];

export function pilarById(id: number): Pilar | undefined {
  return PILARES.find((p) => p.id === id);
}
