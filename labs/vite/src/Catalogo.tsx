import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { useCatalogo } from "./useCatalogo";
import { MAX_EQUIPO, useEquipo } from "./EquipoContext";
import { useFiltrosUrl } from "./useFiltrosUrl";
import { PanelEquipo } from "./PanelEquipo";
import { TarjetaHeroe } from "./TarjetaHeroe";

// Catálogo de héroes. Reúne los tres tipos de estado sin duplicarlos:
// remoto (useCatalogo), local (equipo en EquipoContext) y URL (nombre, rol y misión en useFiltrosUrl).
// Si este componente se desmonta (botón «Ocultar catálogo»), la limpieza del efecto aborta las peticiones en curso.
export function Catalogo({ url }: { url: string }) {
  const { catalogo, misiones, cancelar, reintentar } = useCatalogo(url);
  const { ids, despachar } = useEquipo();
  const { filtros, cambiarFiltros } = useFiltrosUrl();
  const texto = filtros.nombre;
  const [aviso, setAviso] = useState("");
  const manejarReclutar = (heroe: Heroe) => {
    // El reducer es una función pura: lo llamo antes de despachar para saber qué mensaje mostrar.
    if (equipoReducer(ids, { tipo: "añadir", id: heroe.id }) !== ids) {
      despachar({ tipo: "añadir", id: heroe.id });
      setAviso("Reclutaste a " + heroe.nombre);
    } else if (ids.includes(heroe.id)) {
      setAviso(heroe.nombre + " ya está en tu equipo");
    } else {
      setAviso("Tu equipo ya tiene " + MAX_EQUIPO + " héroes");
    }
  };
  if (catalogo.estado === "cargando") return <div><p role="status">Buscando héroes…</p><button onClick={cancelar}>Cancelar carga</button></div>;
  if (catalogo.estado === "cancelado") return <div><p role="status">Carga cancelada</p><button onClick={reintentar}>Reintentar</button></div>;
  if (catalogo.estado === "error") return <div role="alert" className="error"><p>{catalogo.mensaje}</p><button onClick={reintentar}>Reintentar</button></div>;
  // Roles del catálogo sin repetir, para el filtro por rol (?rol=).
  const roles = [...new Set(catalogo.datos.map((heroe) => heroe.rol))];
  const visibles = filtrarHeroes(catalogo.datos, texto).filter((heroe) => !filtros.rol || heroe.rol === filtros.rol);
  return <>
    <h2>{catalogo.datos.length} héroes disponibles</h2>
    <PanelEquipo heroes={catalogo.datos} misiones={misiones} misionId={filtros.mision}
      elegirMision={(mision) => cambiarFiltros({ mision })} aviso={aviso} avisar={setAviso} />
    <label htmlFor="buscar-heroe">Buscar héroe</label>
    <input id="buscar-heroe" type="search" value={texto} onChange={(evento) => cambiarFiltros({ nombre: evento.target.value })} />
    <label htmlFor="filtrar-rol">Rol</label>
    <select id="filtrar-rol" value={filtros.rol} onChange={(evento) => cambiarFiltros({ rol: evento.target.value })}>
      <option value="">Todos los roles</option>
      {roles.map((rol) => <option key={rol} value={rol}>{rol}</option>)}
    </select>
    {visibles.length === 0
      ? <p role="status">Ningún héroe coincide con «{texto}»{filtros.rol && " en el rol " + filtros.rol}</p>
      : <div className="catalogo">{visibles.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={manejarReclutar} />)}</div>}
  </>;
}
