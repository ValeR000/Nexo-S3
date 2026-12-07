import { useState } from "react";
import type { Heroe } from "@dominio/tipos";
import { equipoReducer } from "@dominio/equipoReducer";
import { filtrarHeroes } from "@dominio/filtrar";
import { useCatalogo } from "./useCatalogo";
import { MAX_EQUIPO, useEquipo } from "./EquipoContext";
import { useFiltrosUrl } from "./useFiltrosUrl";
import { PanelEquipo } from "./PanelEquipo";
import { EstadoCatalogo } from "./EstadoCatalogo";
import { Aviso, type VarianteAviso } from "./ui/Aviso";
import { Dialogo } from "./ui/Dialogo";
import { Filtros } from "./ui/Filtros";
import { Tarjeta } from "./ui/Tarjeta";

type Mensaje = { variante: VarianteAviso; texto: string };

// Catálogo de héroes. Reúne los tres tipos de estado sin duplicarlos:
// remoto (useCatalogo), local (equipo en EquipoContext) y URL (nombre, rol y misión en useFiltrosUrl).
// Si este componente se desmonta (botón «Ocultar catálogo»), la limpieza del efecto aborta las peticiones en curso.
// Los estados cargando / error / vacío / lista los pinta EstadoCatalogo; al elegir un héroe se abre su ficha en un Dialogo.
export function Catalogo({ url }: { url: string }) {
  const { catalogo, misiones, cancelar, reintentar } = useCatalogo(url);
  const { ids, despachar } = useEquipo();
  const { filtros, cambiarFiltros } = useFiltrosUrl();
  const [mensaje, setMensaje] = useState<Mensaje>({ variante: "info", texto: "" });
  const [seleccionado, setSeleccionado] = useState<number | null>(null);
  const avisar = (texto: string, variante: VarianteAviso = "info") => setMensaje({ variante, texto });
  const manejarReclutar = (heroe: Heroe) => {
    // El reducer es una función pura: lo llamo antes de despachar para saber qué mensaje mostrar.
    if (equipoReducer(ids, { tipo: "añadir", id: heroe.id }) !== ids) {
      despachar({ tipo: "añadir", id: heroe.id });
      avisar("Reclutaste a " + heroe.nombre, "exito");
    } else if (ids.includes(heroe.id)) {
      avisar(heroe.nombre + " ya está en tu equipo");
    } else {
      avisar("Tu equipo ya tiene " + MAX_EQUIPO + " héroes", "error");
    }
  };
  const abrirFicha = (id: number) => {
    avisar("");
    setSeleccionado(id);
  };

  if (catalogo.estado === "cancelado") {
    return (
      <div className="acciones">
        <Aviso variante="info">Carga cancelada</Aviso>
        <button type="button" onClick={reintentar}>
          Reintentar
        </button>
      </div>
    );
  }
  if (catalogo.estado === "cargando") {
    return (
      <div className="lista-heroes">
        <EstadoCatalogo estado="cargando" heroes={[]} onReintentar={reintentar} onSeleccionar={abrirFicha} />
        <button type="button" onClick={cancelar}>
          Cancelar carga
        </button>
      </div>
    );
  }
  if (catalogo.estado === "error") {
    return (
      <div className="lista-heroes">
        <EstadoCatalogo
          estado="error"
          error={catalogo.mensaje}
          heroes={[]}
          onReintentar={reintentar}
          onSeleccionar={abrirFicha}
        />
      </div>
    );
  }

  // Roles del catálogo sin repetir, para el filtro por rol (?rol=).
  const roles = [...new Set(catalogo.datos.map((heroe) => heroe.rol))];
  const visibles = filtrarHeroes(catalogo.datos, filtros.nombre).filter(
    (heroe) => !filtros.rol || heroe.rol === filtros.rol,
  );
  const heroe = catalogo.datos.find((h) => h.id === seleccionado);
  const hayFiltros = filtros.nombre !== "" || filtros.rol !== "";
  return (
    <>
      <h2>{catalogo.datos.length} héroes disponibles</h2>
      <PanelEquipo
        heroes={catalogo.datos}
        misiones={misiones}
        misionId={filtros.mision}
        elegirMision={(mision) => cambiarFiltros({ mision })}
        mensaje={mensaje}
        avisar={avisar}
      />
      <h2>Catálogo</h2>
      <Filtros
        nombre={filtros.nombre}
        rol={filtros.rol}
        roles={roles}
        onNombre={(nombre) => cambiarFiltros({ nombre })}
        onRol={(rol) => cambiarFiltros({ rol })}
      />
      {visibles.length === 0 && hayFiltros && (
        <div className="acciones">
          <Aviso variante="info">
            Ningún héroe coincide{filtros.nombre && " con «" + filtros.nombre + "»"}
            {filtros.rol && " en el rol " + filtros.rol}.
          </Aviso>
          <button type="button" onClick={() => cambiarFiltros({ nombre: "", rol: "" })}>
            Limpiar filtros
          </button>
        </div>
      )}
      <div className="lista-heroes">
        <EstadoCatalogo estado="listo" heroes={visibles} onReintentar={reintentar} onSeleccionar={abrirFicha} />
      </div>
      <Dialogo
        abierto={heroe !== undefined}
        titulo={heroe ? "Ficha de " + heroe.nombre : ""}
        onCerrar={() => setSeleccionado(null)}
      >
        {heroe && <Tarjeta heroe={heroe} onReclutar={manejarReclutar} />}
        <Aviso variante={mensaje.variante}>{mensaje.texto}</Aviso>
      </Dialogo>
    </>
  );
}
