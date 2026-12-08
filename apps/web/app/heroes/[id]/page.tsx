import Link from "next/link";
import { notFound } from "next/navigation";
import { cargarHeroe, idHeroeDesdeTexto } from "@dominio/catalogo";
import { Pendiente } from "../../../components/Pendiente";
import { API_NEXO } from "../../../lib/config";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. Componente de servidor: funciona al abrir o recargar la URL directamente.
// Un id que no es un entero positivo (abc, 0, -3, 2.5) o un 404 de la API llaman a notFound(),
// que muestra app/heroes/[id]/not-found.tsx. Otros fallos de la API los muestra app/error.tsx.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const idHeroe = idHeroeDesdeTexto(id);
  if (idHeroe === null) notFound();
  const heroe = await cargarHeroe(API_NEXO, idHeroe);
  if (!heroe) notFound();
  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente {heroe.id}</p>
      <h1>{heroe.nombre}</h1>
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <ul>
        <li>Fuerza: {heroe.fuerza}</li>
        <li>Inteligencia: {heroe.inteligencia}</li>
        <li>Velocidad: {heroe.velocidad}</li>
      </ul>
      <Pendiente pasos={[17, 5]} titulo="Datos del héroe">
        Consulta obtenerHeroe(Number(id)) (paso 17) en lugar de cargarHeroe. Muestra el retrato y las estadísticas
        recorriendo el objeto (paso 5).
      </Pendiente>
    </main>
  );
}
