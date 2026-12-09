import type { Metadata } from "next";
import Link from "next/link";

// Con notFound() Next usa los metadatos de este archivo, no los de generateMetadata de la página.
export const metadata: Metadata = { title: "Héroe no encontrado" };

// Se muestra cuando app/heroes/[id]/page.tsx llama a notFound(): id inválido o 404 de la API.
export default function HeroeNoEncontrado() {
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
      <p className="kicker">Expediente</p>
      <h1>Héroe no encontrado</h1>
      <p>No hay ningún héroe con ese identificador. Revisa el enlace o vuelve al catálogo.</p>
      <Link href="/catalogo">← Volver al catálogo</Link>
    </main>
  );
}
