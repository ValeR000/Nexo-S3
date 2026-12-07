import { serializarFiltros } from "./filtros";

// Estado que vive en la URL: el nombre buscado (?nombre=), el rol elegido (?rol=) y la misión (?mision=).
export type Filtros = { nombre: string; rol: string; mision: number | null };

// Lee los filtros de un location.search ("?nombre=bruma&rol=Vanguardia&mision=2").
// En la URL todo es texto: la misión se convierte a número y, si no es un entero positivo, se ignora.
export function leerFiltros(search: string): Filtros {
  const parametros = new URLSearchParams(search);
  const mision = parametros.get("mision") ?? "";
  return {
    nombre: parametros.get("nombre") ?? "",
    rol: parametros.get("rol") ?? "",
    mision: /^[1-9]\d*$/.test(mision) ? Number(mision) : null,
  };
}

// Devuelve el nuevo search con los filtros, conservando los demás parámetros (por ejemplo ?lento=1).
// nombre y rol se codifican con serializarFiltros; los filtros vacíos se quitan para que la URL quede limpia.
export function escribirFiltros(filtros: Filtros, searchActual = ""): string {
  const parametros = new URLSearchParams(searchActual);
  for (const [clave, valor] of new URLSearchParams(serializarFiltros(filtros.nombre, filtros.rol))) {
    if (valor) parametros.set(clave, valor);
    else parametros.delete(clave);
  }
  if (filtros.mision !== null) parametros.set("mision", String(filtros.mision));
  else parametros.delete("mision");
  const texto = parametros.toString();
  return texto ? "?" + texto : "";
}
