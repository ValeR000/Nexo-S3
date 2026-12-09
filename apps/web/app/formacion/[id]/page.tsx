import type { Metadata } from "next";
import Link from "next/link";
import { interpretarCatalogo } from "@dominio/catalogo";
import { EscenarioCuartel } from "../../../components/EscenarioCuartel";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { BriefingEnDialogo } from "../../../components/BriefingEnDialogo";
import { ImportarEquipo } from "../../../components/ImportarEquipo";
import { Planificador } from "../../../components/Planificador";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { API_NEXO } from "../../../lib/config";
import estilos from "./formacion.module.css";

type Props = {
  params: Promise<{ id: string }>;
};

// Título con el nombre de la misión (WCAG 2.4.2). Next memoriza el fetch de /catalogo de la misma petición, así
// que la página no lo vuelve a pedir. Una misión que no está en el catálogo se nombra por su número.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { misiones } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  const mision = misiones.find((candidata) => candidata.id === Number(id));
  return { title: `Formación · ${mision?.nombre ?? `misión ${id}`}` };
}

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
// Rediseño: cabecera con el nombre de la misión, escena del cuartel, arsenal y panel «Planificador de misión».
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  // Paso 20: el formulario «Guardar equipo» valida contra el presupuesto y los roles de esta misión.
  const { heroes, misiones } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  const mision = misiones.find((candidata) => candidata.id === misionId);
  return (
    <main id="contenido" tabIndex={-1} className={`pagina tema-formacion ${estilos.formacion}`}>
      <header className={estilos.cabecera}>
        <Link href="/" className={estilos.volver}>
          ← Volver a la campaña
        </Link>
        <p className="kicker">Preparación del escuadrón · Misión {String(misionId).padStart(2, "0")}</p>
        <h1 className={estilos.titulo}>{mision?.nombre ?? `Misión ${id}`}</h1>
        <p className={estilos.lema}>Recluta tus unidades. Equilibra los roles. Prepara la operación.</p>
        {/* Paso 22: briefing con consultarMision por GraphQL (nombre, lugar y héroes) en el navegador.
            Paso 29: se abre en un diálogo accesible. */}
        <BriefingEnDialogo misionId={misionId} catalogo={mision} />
      </header>
      {/* Rediseño: escena del cuartel con las cuatro plazas (solo visual, lee el mismo EquipoContext). */}
      <EscenarioCuartel heroes={heroes} mision={mision} />
      <div className={estilos.columnas}>
        <div className={estilos.principal}>
          {/* Pasos 16 y 17: planificador que carga los héroes en el navegador con obtenerHeroes (CSR).
              Paso 25: con la caché del catálogo público no los vuelve a pedir en cada formación. */}
          <Planificador />
          {/* Paso 26: importar una selección externa; los ids pasan por normalizarIds. */}
          <ImportarEquipo heroes={heroes} />
        </div>
        <PanelEquipo misionId={misionId} heroes={heroes} mision={mision} />
      </div>
    </main>
  );
}
