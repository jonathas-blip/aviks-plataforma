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
  title: { default: "Aviks Rotina", template: "%s · Aviks" },
  description:
    "Rotina diária em um só lugar: estudo, fé, inglês, leitura e treinos, com estrelas, conquistas e o Vicks.",
  // Uso restrito: não indexar nem seguir links (complementa o robots.txt e o cabeçalho X-Robots-Tag).
  robots: { index: false, follow: false, nocache: true },
  applicationName: "Aviks Rotina",
  // iPhone: abre em tela cheia quando adicionado à Tela de Início.
  appleWebApp: { capable: true, title: "Aviks Rotina", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // iPhone: sem o zoom automático ao tocar em campos de texto (no app da Tela de Início ele não volta sozinho
  // e desloca o que é fixo, como a bolinha do Vicks). O zoom com dois dedos continua funcionando no iOS.
  maximumScale: 1,
  themeColor: "#10243a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${manrope.variable} ${merriweather.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
