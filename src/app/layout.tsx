import type { Metadata } from "next";
import "./globals.css";

/* ------------------------------
   FONTES
------------------------------- */

/* Serif moderna (similar ao estilo do seu logo) */
const playfair = { className: "vibemed-font-playfair-display", variable: "vibemed-fontvar-playfair-display--font-serif", style: { fontFamily: "\"Playfair Display\", Georgia, serif" } };

/* Sans moderna para textos e UI */
const inter = { className: "vibemed-font-inter", variable: "vibemed-fontvar-inter--font-sans", style: { fontFamily: "\"Inter\", Arial, sans-serif" } };

/* ------------------------------
   METADADOS
------------------------------- */

export const metadata: Metadata = {
  title: "VibeMed | Marketing Médico Estratégico",
  description:
    "Especialistas em marketing médico: posicionamento premium, websites modernos e campanhas éticas que ampliam autoridade médica.",
  keywords: [
    "marketing médico",
    "marketing para médicos",
    "sites para médicos",
    "posicionamento médico",
    "vibemed",
  ],
  robots: "index, follow",
  authors: [{ name: "VibeMed" }],
};

/* ------------------------------
   LAYOUT PRINCIPAL
------------------------------- */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="scroll-smooth">
      <body
        className={`${playfair.variable} ${inter.variable} antialiased 
        bg-[#0d1b2a] text-[#e0e5eb] transition-colors duration-300`}
      >
        {children}
      </body>
    </html>
  );
}
