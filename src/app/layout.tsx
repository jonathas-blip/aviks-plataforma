import type { Metadata, Viewport } from "next";
import { Inter, Manrope, Merriweather } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });
const merriweather = Merriweather({
  variable: "--font-merriweather",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Aviks — Educação Financeira Estratégica", template: "%s · Aviks" },
  description:
    "Formação executiva para profissionais financeiros e Aviks News, o jornal diário de conhecimento.",
  // Uso restrito: não indexar nem seguir links (complementa o robots.txt e o cabeçalho X-Robots-Tag).
  robots: { index: false, follow: false, nocache: true },
  applicationName: "Aviks",
  // iPhone: abre em tela cheia quando adicionado à Tela de Início.
  appleWebApp: { capable: true, title: "Aviks", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10243a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${manrope.variable} ${merriweather.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
