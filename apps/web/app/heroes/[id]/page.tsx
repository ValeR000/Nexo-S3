import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { idHeroeDesdeTexto } from "@dominio/catalogo";
import { Estadisticas } from "../../../components/Estadisticas";
import { Retrato } from "../../../components/Retrato";
import { obtenerHeroe } from "../../../lib/catalogo";
import { esErrorHttp } from "../../../lib/http";

type Props = {
  params: Promise<{ id: string }>;
};

// Título con el nombre del héroe (WCAG 2.4.2). Con un id inválido o un 404 la página llama a notFound() y el
// título sale de not-found.tsx; si la API falla, el título no rompe la carga y la página muestra app/error.tsx.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const idHeroe = idHeroeDesdeTexto(id);
  const heroe = idHeroe === null ? null : await obtenerHeroe(idHeroe).catch(() => null);
  return { title: heroe ? heroe.nombre : "Héroe no encontrado" };
}

// Expediente de un héroe. Componente de servidor: funciona al abrir o recargar la URL directamente.
// Paso 17: pide GET /heroes/{id} con obtenerHeroe (lib/catalogo.ts, validado con Zod).
// Un id que no es un entero positivo (abc, 0, -3, 2.5) o un 404 de la API llaman a notFound(),
// que muestra app/heroes/[id]/not-found.tsx. Otros fallos (HTTP, red, validación) los muestra app/error.tsx.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const idHeroe = idHeroeDesdeTexto(id);
  if (idHeroe === null) notFound();
  const heroe = await obtenerHeroe(idHeroe).catch((error: unknown) => {
    if (esErrorHttp(error) && error.status === 404) notFound();
    throw error;
  });
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente {heroe.id}</p>
      <h1>{heroe.nombre}</h1>
      <Retrato heroe={heroe} ancho={192} prioridad />
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <Estadisticas heroe={heroe} />
    </main>
  );
}
