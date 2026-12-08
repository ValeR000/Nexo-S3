// Solo para medir (paso 25): se carga en `next start` con NODE_OPTIONS="--import …" y anota en un archivo
// cada fetch del servidor a la API docente. Así se cuentan también las cargas del catálogo hechas en SSR,
// que el navegador no ve. No forma parte de la app.
import { appendFileSync } from "node:fs";

const registro = process.env.NEXO_REGISTRO_FETCH;
const original = globalThis.fetch;

globalThis.fetch = (entrada, opciones) => {
  const url = typeof entrada === "string" ? entrada : entrada instanceof URL ? entrada.href : entrada.url;
  const metodo = opciones?.method ?? (typeof entrada === "object" && "method" in entrada ? entrada.method : "GET");
  if (registro && url.includes("/api/nexo/")) appendFileSync(registro, metodo + " " + url + "\n");
  return original(entrada, opciones);
};
