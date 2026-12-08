"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Equipo } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo } from "../lib/equipos";
import { describirError, esErrorHttp } from "../lib/http";

type Estado =
  | { estado: "inactivo" }
  | { estado: "guardando" }
  | { estado: "error"; status: number | null; mensaje: string }
  | { estado: "guardado"; equipo: Equipo };

// Formulario mínimo «Guardar equipo» (paso 17): POST /equipos con crearEquipo, el nombre escrito y los
// integrantes del planificador (EquipoContext). Sin sesión la API responde 401 y aquí se muestra su mensaje con un
// enlace a /ingresar; con una sesión vencida o revocada, además se limpia el Context (paso 19). La sesión la valida la API.
export function GuardarEquipo({ onGuardado }: { onGuardado?: (equipo: Equipo) => void }) {
  const { ids } = useEquipo();
  const { token, atenderRechazo } = useSesion();
  const [nombre, setNombre] = useState("");
  const [estado, setEstado] = useState<Estado>({ estado: "inactivo" });

  async function guardar() {
    setEstado({ estado: "guardando" });
    try {
      const equipo = await crearEquipo(token, { nombre: nombre.trim(), integrantes: ids });
      setEstado({ estado: "guardado", equipo });
      onGuardado?.(equipo);
    } catch (error: unknown) {
      atenderRechazo(error);
      setEstado({ estado: "error", status: esErrorHttp(error) ? error.status : null, mensaje: describirError(error) });
    }
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    void guardar();
  }

  const guardando = estado.estado === "guardando";
  return (
    <form onSubmit={enviar} aria-label="Guardar equipo en la API">
      <label>
        Nombre del equipo{" "}
        <input value={nombre} onChange={(evento) => setNombre(evento.target.value)} required maxLength={60} />
      </label>
      <p>Integrantes del planificador: {ids.length === 0 ? "ninguno" : ids.map((id) => `#${id}`).join(", ")}</p>
      <button type="submit" className="boton-primario" disabled={guardando}>
        Guardar equipo
      </button>

      {guardando && <p role="status">Guardando el equipo en la API…</p>}
      {estado.estado === "guardado" && (
        <p role="status">
          Equipo guardado: «{estado.equipo.nombre}» (n.º {estado.equipo.id}) · {estado.equipo.coste} créditos · potencia{" "}
          {estado.equipo.potencia}
        </p>
      )}
      {estado.estado === "error" && (
        <div role="alert">
          <p>No se pudo guardar. {estado.mensaje}</p>
          {estado.status === 401 && <Link href="/ingresar">Ingresa para guardar tu equipo</Link>}
          {/* Red caída o error del servidor (5xx): tiene sentido reintentar lo mismo. 400/401 necesitan otro dato. */}
          {(estado.status === null || estado.status >= 500) && (
            <button type="button" onClick={() => void guardar()}>
              Reintentar
            </button>
          )}
        </div>
      )}
    </form>
  );
}
