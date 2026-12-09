import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import "./esqueleto.css";
import { Cabecera } from "../components/Cabecera";
import { Proveedores } from "../components/Proveedores";

// Paso 35: DM Sans y Space Grotesk con next/font. Next las descarga al construir y las sirve desde el propio
// dominio (sin petición a Google en el navegador). Cada una deja su familia en una variable CSS que globals.css
// pasa a --nexo-fuente-texto y --nexo-fuente-titulo; las variables se definen en <html>.
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap", variable: "--fuente-dm-sans" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], display: "swap", variable: "--fuente-space-grotesk" });

export const metadata: Metadata = {
  title: "NEXO · Central de héroes",
  description: "Forma tu escuadrón y asígnalo a una misión.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${dmSans.variable} ${spaceGrotesk.variable}`}>
      <body>
        <Proveedores>
          <Cabecera />
          {children}
        </Proveedores>
        <footer className="pie-app">NEXO · Reto 04 · Frontend Universidad de Caldas</footer>
      </body>
    </html>
  );
}
