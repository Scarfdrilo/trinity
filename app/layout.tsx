import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trinity | Nexus-9 AI",
  description: "Una inteligencia artificial inspirada en Blade Runner 2049",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
