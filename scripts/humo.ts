// Prueba de humo de la publicación: npm run humo -- <url-del-frontend> [url-de-la-api]
// La API sale del segundo argumento o, si no se da, de NEXT_PUBLIC_NEXO_API.
// Termina con código 1 si la publicación no está lista (o si faltan las URLs).
import { comprobarPublicacion } from "./comprobarPublicacion";

const [frontend, apiArgumento] = process.argv.slice(2);
const api = apiArgumento ?? process.env.NEXT_PUBLIC_NEXO_API;

if (!frontend || !api) {
  console.error("Uso: npm run humo -- <url-del-frontend> [url-de-la-api]  (o define NEXT_PUBLIC_NEXO_API)");
  process.exitCode = 1;
} else {
  const resultado = await comprobarPublicacion(frontend, api);
  console.log(`Frontend: ${frontend} → /catalogo ${resultado.frontend ?? "sin respuesta"}`);
  console.log(`API:      ${api} → /salud ${resultado.api ?? "sin respuesta"}`);
  console.log(JSON.stringify(resultado));
  if (!resultado.lista) process.exitCode = 1;
}
