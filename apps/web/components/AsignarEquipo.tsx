"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Asignacion, Equipo } from "@dominio/tipos";
import { useSesion } from "../context/sesion";
import { listarAsignaciones } from "../lib/asignaciones";
import { listarEquipos } from "../lib/equipos";
import { asignarEquipo } from "../lib/graphql";
import { AvisoApi } from "./AvisoApi";

type Datos = { equipos: Equipo[]; asignaciones: Asignacion[] };
type Carga = { estado: "cargando" } | { estado: "error"; error: unknown } | { estado: "listo"; datos: Datos };

type Props = {
  misionId: number;
  // Cambia cuando «Guardar equipo» crea uno nuevo, para volver a pedir la lista de equipos.
  version: number;
};

// Asignar un equipo guardado a esta misión: elige uno de listarEquipos (REST) y lo envía con la mutación GraphQL
// asignarEquipo({ equipoId, misionId }) (paso 22; antes crearAsignacion por REST, paso 18). Después vuelve a
// consultar las asignaciones de la API. Los errors de GraphQL llegan con el status de extensions aunque el HTTP
// sea 200: un 409 (ese equipo ya está en esta misión) se muestra junto al botón y un 401 limpia la sesión.
export function AsignarEquipo({ misionId, version }: Props) {
  // Paso 19: un 401 con sesión abierta (token vencido o revocado) la limpia y lleva al login.
  const { token, atenderRechazo } = useSesion();
  const [carga, setCarga] = useState<Carga>({ estado: "cargando" });
  const [recargas, setRecargas] = useState(0);
  const [equipoId, setEquipoId] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let vigente = true;
    Promise.all([listarEquipos(token), listarAsignaciones(token)])
      .then(([equipos, asignaciones]) => vigente && setCarga({ estado: "listo", datos: { equipos, asignaciones } }))
      .catch((fallo: unknown) => {
        if (!vigente) return;
        atenderRechazo(fallo);
        setCarga({ estado: "error", error: fallo });
      });
    return () => {
      vigente = false;
    };
  }, [token, version, recargas, atenderRechazo]);

  const recargar = () => setRecargas((numero) => numero + 1);

  function asignar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    void enviar(Number(equipoId));
  }

  // Separado del submit para que «Reintentar» (red caída) repita la misma mutación.
  async function enviar(id: number) {
    setEnviando(true);
    setError(null);
    setAviso("");
    try {
      const asignacion = await asignarEquipo(token, { equipoId: id, misionId });
      setAviso(`Equipo asignado a la misión (asignación n.º ${asignacion.id}).`);
      recargar();
    } catch (fallo: unknown) {
      atenderRechazo(fallo);
      setError(fallo);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section aria-labelledby="titulo-asignar">
      <h2 id="titulo-asignar">Asignar a la misión</h2>
      {carga.estado === "cargando" && <p role="status">Cargando tus equipos…</p>}
      {carga.estado === "error" && (
        <AvisoApi
          error={carga.error}
          accion="cargar tus equipos"
          onReintentar={() => {
            setCarga({ estado: "cargando" });
            recargar();
          }}
        />
      )}
      {carga.estado === "listo" && (
        <form onSubmit={asignar}>
          <p>
            Asignaciones de esta misión:{" "}
            {carga.datos.asignaciones.filter((asignacion) => asignacion.misionId === misionId).length}
          </p>
          {carga.datos.equipos.length === 0 ? (
            <p>Primero guarda un equipo.</p>
          ) : (
            <>
              <label>
                Equipo para la misión{" "}
                <select value={equipoId} onChange={(evento) => setEquipoId(evento.target.value)} required>
                  <option value="">Elige un equipo</option>
                  {carga.datos.equipos.map((equipo) => (
                    <option key={equipo.id} value={equipo.id}>
                      {equipo.nombre}
                    </option>
                  ))}
                </select>
              </label>{" "}
              <button type="submit" disabled={enviando}>
                Asignar a la misión
              </button>
            </>
          )}
        </form>
      )}
      {enviando && <p role="status">Enviando a la API…</p>}
      {aviso && <p role="status">{aviso}</p>}
      {error !== null && (
        <AvisoApi
          error={error}
          accion="asignar el equipo"
          onRefrescar={recargar}
          onReintentar={() => void enviar(Number(equipoId))}
        />
      )}
    </section>
  );
}
