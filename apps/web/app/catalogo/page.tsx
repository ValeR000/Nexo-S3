import type { Metadata } from "next";
import { interpretarCatalogo } from "@dominio/catalogo";
import { CatalogoActualizable } from "../../components/CatalogoActualizable";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import estilos from "./catalogo.module.css";

export const metadata: Metadata = { title: "Catálogo" };

// Catálogo completo (paso 16). Componente de servidor con SSR: cargarCatalogoServidor pide /catalogo con
// cache: "no-store", así Next.js no lo prerenderiza en el build y lo renderiza en cada petición.
// La respuesta llega como unknown y se valida con Zod (interpretarCatalogo, packages/dominio) antes de usarla.
// RSC: esta página carga y valida en el servidor; FiltrosCatalogo ("use client") solo recibe los héroes,
// que son datos serializables. Si la API falla o los datos no cumplen el esquema, lo muestra app/error.tsx;
// mientras carga, app/catalogo/loading.tsx.
// Paso 17: aquí no se usa obtenerHeroes página a página. /catalogo trae los 18 héroes en una sola petición;
// seguir next serían 3 peticiones en fila (cada página dice cuál es la siguiente) y el SSR esperaría las tres.
// obtenerHeroes con next se usa en el planificador de /formacion/[id], que carga en el navegador.
// Paso 25: «Actualizar» (CatalogoActualizable) recarga desde el navegador con la caché del catálogo público,
// la misma que usa el planificador; la primera pintura sigue saliendo del servidor.
export default async function Catalogo() {
  const { heroes } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  return (
    <main id="contenido" tabIndex={-1} className={`pagina ${estilos.catalogo}`}>
      {/* Rediseño: encabezado con kicker, título y entradilla como las secciones de la referencia. */}
      <header className="encabezado-pagina">
        <p className="kicker">Arsenal de héroes / Ciudad Nexo</p>
        <h1 className="titulo-pagina">Catálogo</h1>
        <p className="entradilla">Distintos poderes. Un mismo propósito. Busca por nombre o filtra por rol.</p>
      </header>
      <CatalogoActualizable heroesIniciales={heroes} claseLista={estilos.lista} />
    </main>
  );
}
