import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vessó — Assistente PNA",
  description:
    "Sistema de apoio à preparação para o concurso público da Polícia Nacional de Angola.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0F0D0B",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-AO">
      <body>{children}</body>
    </html>
  );
}
