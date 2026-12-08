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
    <main className="pagina">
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
