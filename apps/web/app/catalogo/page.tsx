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
export default async function Catalogo() {
  const { heroes } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo heroes={heroes} claseLista={estilos.lista} />
      <Pendiente pasos={[17, 25]} titulo="Tarjetas de héroe">
        Cambia cada enlace de la lista por {"<TarjetaHeroe key={heroe.id} heroe={heroe} />"} (paso 17) y usa la caché
        del paso 25 para no repetir peticiones. La carga en el servidor con cargarCatalogoServidor ya está hecha (paso
        16).
      </Pendiente>
    </main>
  );
}
