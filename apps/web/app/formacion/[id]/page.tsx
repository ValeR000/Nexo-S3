import Link from "next/link";
import { interpretarCatalogo } from "@dominio/catalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { BriefingEnDialogo } from "../../../components/BriefingEnDialogo";
import { ImportarEquipo } from "../../../components/ImportarEquipo";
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
      {/* Paso 22: briefing con consultarMision por GraphQL (nombre, lugar y héroes) en el navegador.
          Paso 29: se abre en un diálogo accesible. */}
      <BriefingEnDialogo misionId={misionId} catalogo={mision} />
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          {/* Pasos 16 y 17: planificador que carga los héroes en el navegador con obtenerHeroes (CSR).
              Paso 25: con la caché del catálogo público no los vuelve a pedir en cada formación. */}
          <Planificador />
          {/* Paso 26: importar una selección externa; los ids pasan por normalizarIds. */}
          <ImportarEquipo heroes={heroes} />
        </section>
        <PanelEquipo misionId={misionId} heroes={heroes} mision={mision} />
      </div>
    </main>
  );
}
