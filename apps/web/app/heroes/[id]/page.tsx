import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { idHeroeDesdeTexto } from "@dominio/catalogo";
import { CuerpoCompleto } from "../../../components/CuerpoCompleto";
import { Estadisticas } from "../../../components/Estadisticas";
import { Retrato } from "../../../components/Retrato";
import { obtenerHeroe } from "../../../lib/catalogo";
import { esErrorHttp } from "../../../lib/http";
import estilos from "./heroe.module.css";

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
  // Rediseño: ficha a dos columnas como el arsenal de la referencia: figura de cuerpo completo (candidata a LCP,
  // se precarga) y los datos en una superficie. Sin cuerpo completo en la API, queda el retrato de siempre.
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
      <Link href="/catalogo" className={estilos.volver}>
        ← Volver al catálogo
      </Link>
      <div className={estilos.expediente}>
        <div className={estilos.visual}>
          {heroe.arte?.cuerpoCompleto ? (
            <CuerpoCompleto heroe={heroe} ancho={320} prioridad className={estilos.figura} />
          ) : (
            <Retrato heroe={heroe} ancho={192} prioridad />
          )}
        </div>
        <div className={`superficie ${estilos.datos}`}>
          <p className="kicker">Expediente {heroe.id}</p>
          <h1 className="titulo-pagina">{heroe.nombre}</h1>
          {heroe.poder && (
            <p className={estilos.chips}>
              <span>Poder · {heroe.poder}</span>
            </p>
          )}
          <p>
            {heroe.rol} · {heroe.coste} créditos
          </p>
          {heroe.descripcion && <p className={estilos.descripcion}>{heroe.descripcion}</p>}
          <Estadisticas heroe={heroe} />
        </div>
      </div>
    </main>
  );
}
