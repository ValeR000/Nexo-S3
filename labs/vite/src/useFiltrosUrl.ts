import { useState } from "react";
import { escribirFiltros, leerFiltros, type Filtros } from "../../../packages/dominio/filtrosUrl";

// Estado de URL: lee ?nombre=, ?rol= y ?mision= al montar y, en cada cambio, reescribe la URL con history.replaceState
// (sin recargar ni añadir entradas al historial). Así el enlace se puede compartir o recargar sin perder el filtro.
export function useFiltrosUrl() {
  const [filtros, setFiltros] = useState<Filtros>(() => leerFiltros(window.location.search));
  const cambiarFiltros = (cambios: Partial<Filtros>) => {
    const nuevos = { ...filtros, ...cambios };
    setFiltros(nuevos);
    const { pathname, search, hash } = window.location;
    window.history.replaceState(null, "", pathname + escribirFiltros(nuevos, search) + hash);
  };
  return { filtros, cambiarFiltros };
}
