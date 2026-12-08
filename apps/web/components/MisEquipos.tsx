"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import type { Asignacion, Equipo, Mision } from "@dominio/tipos";
import { useSesion } from "../context/sesion";
import {
  actualizarAsignacion,
  eliminarAsignacion,
  listarAsignaciones,
  obtenerAsignacion,
  reemplazarAsignacion,
} from "../lib/asignaciones";
import { actualizarEquipo, eliminarEquipo, listarEquipos, obtenerEquipo, reemplazarEquipo } from "../lib/equipos";
import { esquemaIntegrantesTexto, esquemaNombreEquipo } from "../lib/formularioEquipo";
import { AvisoApi } from "./AvisoApi";
import { ConfirmarDialogo } from "./ConfirmarDialogo";

type Datos = { equipos: Equipo[]; asignaciones: Asignacion[] };
type Carga = { estado: "cargando" } | { estado: "error"; error: unknown } | { estado: "listo"; datos: Datos };
type Borrado = { tipo: "equipo" | "asignacion"; id: number; titulo: string };

// «Mis equipos» (paso 18): los equipos y asignaciones de la cuenta del token, con REST completo.
// Lista: listarEquipos + listarAsignaciones. Por equipo: obtenerEquipo («Ver detalle»), actualizarEquipo (PATCH
// del nombre), reemplazarEquipo (PUT de los integrantes) y eliminarEquipo (DELETE 204, con confirmación).
// Después de cada escritura se vuelve a consultar la API en vez de cambiar la lista a mano.
export function MisEquipos({ misiones }: { misiones: Mision[] }) {
  // Paso 19: un 401 (token vencido o revocado) limpia la sesión del Context y lleva al login.
  const { token, atenderRechazo } = useSesion();
  const [carga, setCarga] = useState<Carga>({ estado: "cargando" });
  const [version, setVersion] = useState(0);
  const [actualizando, setActualizando] = useState(false);
  const [borrado, setBorrado] = useState<Borrado | null>(null);
  const [errorBorrado, setErrorBorrado] = useState<unknown>(null);
  const [borrando, setBorrando] = useState(false);

  useEffect(() => {
    let vigente = true;
    Promise.all([listarEquipos(token), listarAsignaciones(token)])
      .then(([equipos, asignaciones]) => vigente && setCarga({ estado: "listo", datos: { equipos, asignaciones } }))
      .catch((error: unknown) => {
        if (!vigente) return;
        atenderRechazo(error);
        setCarga({ estado: "error", error });
      })
      .finally(() => vigente && setActualizando(false));
    return () => {
      vigente = false;
    };
  }, [token, version, atenderRechazo]);

  // Se llama desde eventos (después de escribir o al reintentar); el efecto vuelve a consultar la API.
  const recargar = () => {
    setActualizando(true);
    setVersion((numero) => numero + 1);
  };

  async function confirmarBorrado() {
    if (!borrado) return;
    setBorrando(true);
    setErrorBorrado(null);
    try {
      if (borrado.tipo === "equipo") await eliminarEquipo(token, borrado.id);
      else await eliminarAsignacion(token, borrado.id);
      setBorrado(null);
      recargar();
    } catch (error: unknown) {
      atenderRechazo(error);
      setErrorBorrado(error);
    } finally {
      setBorrando(false);
    }
  }

  function cerrarBorrado() {
    setBorrado(null);
    setErrorBorrado(null);
  }

  if (carga.estado === "cargando") return <p role="status">Cargando tus equipos…</p>;
  if (carga.estado === "error") {
    return (
      <AvisoApi
        error={carga.error}
        accion="cargar tus equipos"
        onReintentar={() => {
          setCarga({ estado: "cargando" });
          recargar();
        }}
      />
    );
  }

  const { equipos, asignaciones } = carga.datos;
  const nombreMision = (id: number) => misiones.find((mision) => mision.id === id)?.nombre ?? `Misión n.º ${id}`;
  const nombreEquipo = (id: number) => equipos.find((equipo) => equipo.id === id)?.nombre ?? `Equipo n.º ${id}`;

  return (
    <>
      {actualizando && <p role="status">Actualizando la lista…</p>}
      <section aria-labelledby="titulo-equipos">
        <h2 id="titulo-equipos">Equipos ({equipos.length})</h2>
        {equipos.length === 0 ? (
          <p>Todavía no tienes equipos. Forma uno en la campaña y pulsa «Guardar equipo».</p>
        ) : (
          <ul style={{ display: "grid", gap: "1rem", listStyle: "none" }}>
            {equipos.map((equipo) => (
              <FilaEquipo
                key={equipo.id}
                equipo={equipo}
                token={token}
                onCambio={recargar}
                onEliminar={() =>
                  setBorrado({ tipo: "equipo", id: equipo.id, titulo: `¿Eliminar el equipo «${equipo.nombre}»?` })
                }
              />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="titulo-asignaciones">
        <h2 id="titulo-asignaciones">Asignaciones ({asignaciones.length})</h2>
        {asignaciones.length === 0 ? (
          <p>Ningún equipo está asignado a una misión. Asígnalo desde el panel de la formación.</p>
        ) : (
          // Tabla y no lista: sus filas no son listitem, así la prueba E2E encuentra cada equipo una sola vez.
          <table>
            <thead>
              <tr>
                <th scope="col">Asignación</th>
                <th scope="col">Equipo y misión</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {asignaciones.map((asignacion) => (
                <FilaAsignacion
                  key={asignacion.id}
                  asignacion={asignacion}
                  token={token}
                  texto={`«${nombreEquipo(asignacion.equipoId)}» en «${nombreMision(asignacion.misionId)}»`}
                  equipos={equipos}
                  misiones={misiones}
                  onCambio={recargar}
                  onEliminar={() =>
                    setBorrado({
                      tipo: "asignacion",
                      id: asignacion.id,
                      titulo: `¿Quitar la asignación n.º ${asignacion.id}?`,
                    })
                  }
                />
              ))}
            </tbody>
          </table>
        )}
      </section>

      <ConfirmarDialogo
        abierto={borrado !== null}
        titulo={borrado?.titulo ?? ""}
        textoConfirmar="Sí, eliminar"
        ocupado={borrando}
        onConfirmar={() => void confirmarBorrado()}
        onCancelar={cerrarBorrado}
      >
        <p>Esta acción no se puede deshacer.</p>
        {errorBorrado !== null && (
          <AvisoApi
            error={errorBorrado}
            accion="eliminar"
            onReintentar={() => void confirmarBorrado()}
            onRefrescar={() => {
              cerrarBorrado();
              recargar();
            }}
          />
        )}
      </ConfirmarDialogo>
    </>
  );
}

type CamposIntegrantes = z.input<typeof esquemaIntegrantesTexto>;
type DatosIntegrantes = z.output<typeof esquemaIntegrantesTexto>;
type CamposNombre = z.input<typeof esquemaNombreEquipo>;
type DatosNombre = z.output<typeof esquemaNombreEquipo>;

type PropsFila = {
  equipo: Equipo;
  token: string;
  onCambio: () => void;
  onEliminar: () => void;
};

function FilaEquipo({ equipo, token, onCambio, onEliminar }: PropsFila) {
  const { atenderRechazo } = useSesion();
  const [editando, setEditando] = useState(false);
  // Paso 20: la edición valida con las mismas reglas de equipoSchema que «Guardar equipo» (lib/formularioEquipo.ts).
  const formNombre = useForm<CamposNombre, unknown, DatosNombre>({
    resolver: zodResolver(esquemaNombreEquipo),
    defaultValues: { nombre: equipo.nombre },
  });
  const formIntegrantes = useForm<CamposIntegrantes, unknown, DatosIntegrantes>({
    resolver: zodResolver(esquemaIntegrantesTexto),
    defaultValues: { integrantes: equipo.integrantes.join(", ") },
  });
  const errorNombre = formNombre.formState.errors.nombre?.message;
  const errorIntegrantes = formIntegrantes.formState.errors.integrantes?.message;
  const idErrorNombre = `equipo-${equipo.id}-nombre-error`;
  const idErrorIntegrantes = `equipo-${equipo.id}-integrantes-error`;
  const [detalle, setDetalle] = useState<Equipo | null>(null);
  const [error, setError] = useState<{ accion: string; error: unknown } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState("");

  async function ejecutar(accion: string, operacion: () => Promise<void>) {
    setOcupado(true);
    setError(null);
    setAviso("");
    try {
      await operacion();
    } catch (fallo: unknown) {
      // Los campos no se borran: con un 400 se corrige lo escrito y se vuelve a enviar.
      atenderRechazo(fallo);
      setError({ accion, error: fallo });
    } finally {
      setOcupado(false);
    }
  }

  const verDetalle = () =>
    ejecutar("consultar el detalle", async () => {
      setDetalle(await obtenerEquipo(token, equipo.id));
    });

  // handleSubmit solo llama a la API si el esquema aprueba el nombre (ya recortado por trim).
  function guardarNombre({ nombre }: DatosNombre) {
    return ejecutar("guardar los cambios", async () => {
      const actualizado = await actualizarEquipo(token, equipo.id, { nombre });
      setEditando(false);
      setAviso(`Nombre cambiado a «${actualizado.nombre}».`);
      onCambio();
    });
  }

  function guardarIntegrantes({ integrantes }: DatosIntegrantes) {
    return ejecutar("reemplazar los integrantes", async () => {
      // PUT reemplaza el recurso completo: se manda también el nombre actual.
      await reemplazarEquipo(token, equipo.id, { nombre: equipo.nombre, integrantes });
      setEditando(false);
      setAviso("Integrantes reemplazados.");
      onCambio();
    });
  }

  return (
    <li style={{ padding: "1rem", border: "1px solid #8a8a8a", borderRadius: 8 }}>
      <h3>{equipo.nombre}</h3>
      <p>
        {equipo.integrantes.length} héroes (#{equipo.integrantes.join(", #")}) · {equipo.coste} créditos · potencia{" "}
        {equipo.potencia} · {equipo.roles.join(", ")}
      </p>
      <button type="button" onClick={() => void verDetalle()} disabled={ocupado}>
        Ver detalle
      </button>{" "}
      <button
        type="button"
        onClick={() => {
          setEditando(!editando);
          formNombre.reset({ nombre: equipo.nombre });
          formIntegrantes.reset({ integrantes: equipo.integrantes.join(", ") });
          setError(null);
        }}
        aria-expanded={editando}
      >
        Editar
      </button>{" "}
      <button type="button" onClick={onEliminar}>
        Eliminar
      </button>
      {detalle && (
        <p>
          Detalle (GET /equipos/{detalle.id}): dueño n.º {detalle.usuarioId}, integrantes #
          {detalle.integrantes.join(", #")}, {detalle.coste} créditos, potencia {detalle.potencia}.
        </p>
      )}
      {editando && (
        <>
          <form onSubmit={formNombre.handleSubmit(guardarNombre)} noValidate>
            <label>
              Nombre del equipo{" "}
              <input
                {...formNombre.register("nombre")}
                aria-invalid={errorNombre ? true : undefined}
                aria-describedby={errorNombre ? idErrorNombre : undefined}
              />
            </label>{" "}
            <button type="submit" disabled={ocupado}>
              Guardar cambios
            </button>
            {errorNombre && (
              <p id={idErrorNombre} className="error-campo">
                {errorNombre}
              </p>
            )}
          </form>
          <form onSubmit={formIntegrantes.handleSubmit(guardarIntegrantes)} noValidate>
            <label>
              Integrantes (IDs separados por comas){" "}
              <input
                {...formIntegrantes.register("integrantes")}
                aria-invalid={errorIntegrantes ? true : undefined}
                aria-describedby={errorIntegrantes ? idErrorIntegrantes : undefined}
              />
            </label>{" "}
            <button type="submit" disabled={ocupado}>
              Reemplazar integrantes
            </button>
            {errorIntegrantes && (
              <p id={idErrorIntegrantes} className="error-campo">
                {errorIntegrantes}
              </p>
            )}
          </form>
        </>
      )}
      {ocupado && <p role="status">Enviando a la API…</p>}
      {aviso && <p role="status">{aviso}</p>}
      {error && (
        // Sin «Reintentar» aquí: los datos siguen en el formulario y basta con volver a pulsar el botón.
        <AvisoApi error={error.error} accion={error.accion} onRefrescar={onCambio} />
      )}
    </li>
  );
}

type PropsAsignacion = {
  asignacion: Asignacion;
  token: string;
  texto: string;
  equipos: Equipo[];
  misiones: Mision[];
  onCambio: () => void;
  onEliminar: () => void;
};

// Fila de una asignación: obtenerAsignacion («Ver detalle»), actualizarAsignacion (PATCH solo de la misión),
// reemplazarAsignacion (PUT de equipo y misión) y eliminarAsignacion (con confirmación).
function FilaAsignacion({ asignacion, token, texto, equipos, misiones, onCambio, onEliminar }: PropsAsignacion) {
  const { atenderRechazo } = useSesion();
  const [modificando, setModificando] = useState(false);
  const [equipoId, setEquipoId] = useState(asignacion.equipoId);
  const [misionId, setMisionId] = useState(asignacion.misionId);
  const [detalle, setDetalle] = useState<Asignacion | null>(null);
  const [error, setError] = useState<{ accion: string; error: unknown } | null>(null);
  const [ocupado, setOcupado] = useState(false);

  async function ejecutar(accion: string, operacion: () => Promise<void>) {
    setOcupado(true);
    setError(null);
    try {
      await operacion();
    } catch (fallo: unknown) {
      atenderRechazo(fallo);
      setError({ accion, error: fallo });
    } finally {
      setOcupado(false);
    }
  }

  const cambiarMision = () =>
    ejecutar("cambiar la misión", async () => {
      await actualizarAsignacion(token, asignacion.id, { misionId });
      setModificando(false);
      onCambio();
    });

  const reemplazar = () =>
    ejecutar("reemplazar la asignación", async () => {
      await reemplazarAsignacion(token, asignacion.id, { equipoId, misionId });
      setModificando(false);
      onCambio();
    });

  return (
    <tr>
      <td>n.º {asignacion.id}</td>
      <td>
        {texto}
        {detalle && (
          <p>
            Detalle (GET /asignaciones/{detalle.id}): equipo n.º {detalle.equipoId}, misión n.º {detalle.misionId}.
          </p>
        )}
        {modificando && (
          <form onSubmit={(evento) => evento.preventDefault()}>
            <label>
              Equipo{" "}
              <select value={equipoId} onChange={(evento) => setEquipoId(Number(evento.target.value))}>
                {equipos.map((equipo) => (
                  <option key={equipo.id} value={equipo.id}>
                    {equipo.nombre}
                  </option>
                ))}
              </select>
            </label>{" "}
            <label>
              Misión{" "}
              <select value={misionId} onChange={(evento) => setMisionId(Number(evento.target.value))}>
                {misiones.map((mision) => (
                  <option key={mision.id} value={mision.id}>
                    {mision.nombre}
                  </option>
                ))}
              </select>
            </label>{" "}
            <button type="button" onClick={() => void cambiarMision()} disabled={ocupado}>
              Cambiar solo la misión
            </button>{" "}
            <button type="button" onClick={() => void reemplazar()} disabled={ocupado}>
              Reemplazar asignación
            </button>
          </form>
        )}
        {error && <AvisoApi error={error.error} accion={error.accion} onRefrescar={onCambio} />}
      </td>
      <td>
        <button
          type="button"
          disabled={ocupado}
          onClick={() =>
            void ejecutar("consultar el detalle", async () => {
              setDetalle(await obtenerAsignacion(token, asignacion.id));
            })
          }
        >
          Ver detalle
        </button>{" "}
        <button type="button" onClick={() => setModificando(!modificando)} aria-expanded={modificando}>
          Modificar
        </button>{" "}
        <button type="button" onClick={onEliminar}>
          Quitar asignación
        </button>
      </td>
    </tr>
  );
}
