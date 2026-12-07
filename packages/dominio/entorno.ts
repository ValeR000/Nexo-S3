// Valida la URL base de la API que llega por variable de entorno (VITE_NEXO_API en Vite).
// Si falta o no es una URL http(s), devuelve un mensaje que dice cómo arreglarlo.
export type UrlApi = { ok: true; url: string } | { ok: false; mensaje: string };

export function validarUrlApi(valor: string | undefined, nombre = "VITE_NEXO_API"): UrlApi {
  const texto = valor?.trim() ?? "";
  if (!texto) {
    return {
      ok: false,
      mensaje: "Falta la variable " + nombre + ". Copia .env.example como .env y reinicia npm run dev.",
    };
  }
  let url: URL;
  try {
    url = new URL(texto);
  } catch {
    return { ok: false, mensaje: "La variable " + nombre + " no es una URL válida: «" + texto + "»." };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, mensaje: "La variable " + nombre + " debe empezar por http:// o https://." };
  }
  // Sin barra final: las rutas se añaden como base + "/heroes".
  return { ok: true, url: texto.replace(/\/+$/, "") };
}
