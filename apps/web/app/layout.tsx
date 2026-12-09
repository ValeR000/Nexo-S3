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

// WCAG 2.4.2: cada ruta pone su título y la plantilla le añade « · NEXO» (por ejemplo «Catálogo · NEXO»).
export const metadata: Metadata = {
  title: { default: "Central de héroes · NEXO", template: "%s · NEXO" },
  description: "Forma tu escuadrón y asígnalo a una misión.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${dmSans.variable} ${spaceGrotesk.variable}`}>
      <body>
        {/* WCAG 2.4.1: primer elemento enfocable. Solo se ve al recibir foco y lleva al <main id="contenido">
            de cada página (tabIndex={-1} para que reciba el foco), saltándose la cabecera. */}
        <a href="#contenido" className="saltar-contenido">
          Saltar al contenido
        </a>
        <Proveedores>
          <Cabecera />
          {children}
        </Proveedores>
        {/* Rediseño: pie como el de la referencia (marca, créditos y enlace a la API docente). */}
        <footer className="pie-app">
          <p className="marca">
            NEXO <span className="marca-sub">Operations network</span>
          </p>
          <p>NEXO · Reto 04 · Frontend Universidad de Caldas</p>
          <p>Personajes originales · imágenes de la docente</p>
          <a href="https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/">
            Explorar API <span aria-hidden="true">↗</span>
          </a>
        </footer>
      </body>
    </html>
  );
}
