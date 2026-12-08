import Link from "next/link";
import { interpretarCatalogo } from "@dominio/catalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";
import { Planificador } from "../../../components/Planificador";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { API_NEXO } from "../../../lib/config";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  // Paso 20: el formulario «Guardar equipo» valida contra el presupuesto y los roles de esta misión.
  const { heroes, misiones } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  const mision = misiones.find((candidata) => candidata.id === misionId);
  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <Pendiente pasos={[22, 12]} titulo="Briefing de la misión">
        Consulta la misión con consultarMision(misionId) por GraphQL (paso 22) y muestra nombre, lugar, presupuesto,
        objetivo y roles en un diálogo accesible: foco atrapado, Escape para cerrar y foco de vuelta al botón que lo
        abrió.
      </Pendiente>
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          {/* Pasos 16 y 17: planificador que carga los héroes en el navegador con obtenerHeroes (CSR). */}
          <Planificador />
          <Pendiente pasos={[25]} titulo="Caché de héroes">
            Usa la caché del paso 25 para no volver a pedir los héroes en cada formación. Las tarjetas con «Reclutar» ya
            están (paso 17).
          </Pendiente>
        </section>
        <PanelEquipo misionId={misionId} heroes={heroes} mision={mision} />
      </div>
    </main>
  );
}
