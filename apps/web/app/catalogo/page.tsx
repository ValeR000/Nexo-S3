import { interpretarCatalogo } from "@dominio/catalogo";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import estilos from "./catalogo.module.css";

// Catálogo completo (paso 16). Componente de servidor con SSR: cargarCatalogoServidor pide /catalogo con
// cache: "no-store", así Next.js no lo prerenderiza en el build y lo renderiza en cada petición.
// La respuesta llega como unknown y se valida con Zod (interpretarCatalogo, packages/dominio) antes de usarla.
// RSC: esta página carga y valida en el servidor; FiltrosCatalogo ("use client") solo recibe los héroes,
// que son datos serializables. Si la API falla o los datos no cumplen el esquema, lo muestra app/error.tsx;
// mientras carga, app/catalogo/loading.tsx.
// Paso 17: aquí no se usa obtenerHeroes página a página. /catalogo trae los 18 héroes en una sola petición;
// seguir next serían 3 peticiones en fila (cada página dice cuál es la siguiente) y el SSR esperaría las tres.
// obtenerHeroes con next se usa en el planificador de /formacion/[id], que carga en el navegador.
export default async function Catalogo() {
  const { heroes } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo heroes={heroes} claseLista={estilos.lista} />
      <Pendiente pasos={[25]} titulo="Caché del catálogo">
        Usa la caché del paso 25 para no repetir peticiones. La carga en el servidor (paso 16) y las tarjetas con
        TarjetaHeroe (paso 17) ya están hechas.
      </Pendiente>
    </main>
  );
}
