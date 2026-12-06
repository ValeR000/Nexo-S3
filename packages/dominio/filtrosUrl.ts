// Estado que vive en la URL: el texto de búsqueda (?q=) y la misión elegida (?mision=).
export type Filtros = { q: string; mision: number | null };

// Lee los filtros de un location.search ("?q=bruma&mision=2"). Una misión que no sea un entero positivo se ignora.
export function leerFiltros(search: string): Filtros {
  const parametros = new URLSearchParams(search);
  const mision = parametros.get("mision") ?? "";
  return {
    q: parametros.get("q") ?? "",
    mision: /^[1-9]\d*$/.test(mision) ? Number(mision) : null,
  };
}

// Devuelve el nuevo search con los filtros, conservando los demás parámetros (por ejemplo ?lento=1).
// Los filtros vacíos se quitan para que la URL quede limpia.
export function escribirFiltros(filtros: Filtros, searchActual = ""): string {
  const parametros = new URLSearchParams(searchActual);
  if (filtros.q) parametros.set("q", filtros.q);
  else parametros.delete("q");
  if (filtros.mision !== null) parametros.set("mision", String(filtros.mision));
  else parametros.delete("mision");
  const texto = parametros.toString();
  return texto ? "?" + texto : "";
}
