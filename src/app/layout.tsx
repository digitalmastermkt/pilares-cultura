import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pilares + Cultura — Salatiel Batista",
  description:
    "Dinâmica Pilares + Cultura do método GPMV. Diagnóstico individual e mural realtime para palestras.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
