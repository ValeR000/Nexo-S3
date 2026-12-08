import Link from "next/link";

// Se muestra cuando app/heroes/[id]/page.tsx llama a notFound(): id inválido o 404 de la API.
export default function HeroeNoEncontrado() {
  return (
    <main className="pagina">
      <p className="kicker">Expediente</p>
      <h1>Héroe no encontrado</h1>
      <p>No hay ningún héroe con ese identificador. Revisa el enlace o vuelve al catálogo.</p>
      <Link href="/catalogo">← Volver al catálogo</Link>
    </main>
  );
}
