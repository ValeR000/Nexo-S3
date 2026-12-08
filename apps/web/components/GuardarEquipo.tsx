"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { mensajeFallo, noDebeOcurrir, type FalloGuardado } from "@dominio/clienteTipado";
import { resumirEquipo } from "@dominio/resumir";
import type { Equipo, Heroe, Mision } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { guardarEquipo } from "../lib/equipos";
import { esquemaGuardarEquipo, type CamposEquipo } from "../lib/formularioEquipo";
import { crearErrorHttp } from "../lib/http";
import { fetchSimulado, leerSimulacion, OPCIONES_SIMULACION, type Simulacion } from "../lib/simularApi";

type Props = {
  heroes: Heroe[];
  // Misión de la formación; si no existe en el catálogo no hay validación cruzada.
  mision: Mision | undefined;
  onGuardado?: (equipo: Equipo) => void;
};

type DatosEquipo = z.output<ReturnType<typeof esquemaGuardarEquipo>>;
type FalloEnvio = { fallo: FalloGuardado; datos: DatosEquipo };

// Selector para simular la respuesta de la API: solo con next dev (Next reemplaza NODE_ENV al compilar).
const MODO_DESARROLLO = process.env.NODE_ENV === "development";

// Un caso de fallo por rama (paso 21). El default con never obliga a atender todo caso nuevo de FalloGuardado.
function AvisoFallo({ fallo, reintentar }: { fallo: FalloGuardado; reintentar: () => void }) {
  const mensaje = mensajeFallo(fallo);
  switch (fallo.tipo) {
    case "formato":
      // La API pudo haber guardado el equipo: no se ofrece «Reintentar» para no crearlo dos veces.
      return (
        <div role="alert">
          <p>No se puede mostrar el equipo guardado. {mensaje}</p>
          <Link href="/equipos">Revisa Mis equipos antes de volver a guardar</Link>
        </div>
      );
    case "http":
      return (
        <div role="alert">
          <p>No se pudo guardar. {mensaje}</p>
          {fallo.status === 401 && <Link href="/ingresar">Ingresa para guardar tu equipo</Link>}
          {/* Error del servidor (5xx): tiene sentido reintentar lo mismo. 401 necesita otra sesión. */}
          {fallo.status >= 500 && (
            <button type="button" onClick={reintentar}>
              Reintentar
            </button>
          )}
        </div>
      );
    case "red":
      return (
        <div role="alert">
          <p>No se pudo guardar. {mensaje}</p>
          <button type="button" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      );
    default:
      return noDebeOcurrir(fallo);
  }
}

// IDs elegidos en los campos, sin vacíos ni repetidos: lo que se refleja en el planificador.
function elegidos(campos: CamposEquipo["integrantes"]): number[] {
  const ids = campos.filter((campo) => campo.id !== "").map((campo) => Number(campo.id));
  return ids.filter((id, indice) => ids.indexOf(id) === indice).slice(0, 4);
}

const mismos = (a: number[], b: number[]) => a.length === b.length && a.every((id) => b.includes(id));

// Al menos dos campos, como pide el formulario (de 2 a 4 integrantes).
function aCampos(ids: number[]): CamposEquipo["integrantes"] {
  const campos = ids.map((id) => ({ id: String(id) }));
  while (campos.length < 2) campos.push({ id: "" });
  return campos;
}

// «Guardar equipo» (pasos 17 y 20): React Hook Form + zodResolver con equipoSchema (código aprobado) y la
// validación cruzada con la misión. Los integrantes son campos dinámicos (useFieldArray, de 2 a 4) sincronizados
// con el EquipoContext: «Reclutar» en el planificador cambia los campos y cada campo cambia el planificador.
// handleSubmit solo envía si la validación pasa; un 400 de la API vuelve al formulario con setError.
// Paso 21: envía con guardarEquipo, que devuelve un resultado discriminado (ok / formato / http / red) en vez de lanzar.
export function GuardarEquipo({ heroes, mision, onGuardado }: Props) {
  const { ids, despachar } = useEquipo();
  const { token, atenderRechazo } = useSesion();
  const [guardado, setGuardado] = useState<Equipo | null>(null);
  const [fallo, setFallo] = useState<FalloEnvio | null>(null);
  const [simulacion, setSimulacion] = useState<Simulacion | null>(null);
  const resolver = useMemo(() => zodResolver(esquemaGuardarEquipo(heroes, mision)), [heroes, mision]);
  const {
    control,
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CamposEquipo, unknown, DatosEquipo>({
    resolver,
    defaultValues: { nombre: "", integrantes: aCampos(ids) },
  });
  const { fields, append, remove, replace } = useFieldArray({ control, name: "integrantes" });

  // Planificador → campos: «Reclutar» o «Retirar» cambian el EquipoContext y aquí se reflejan.
  useEffect(() => {
    if (!mismos(elegidos(getValues("integrantes")), ids)) replace(aCampos(ids));
  }, [ids, getValues, replace]);

  // Campos → planificador: después de cambiar, agregar o quitar un integrante.
  function sincronizar() {
    const nuevos = elegidos(getValues("integrantes"));
    if (mismos(nuevos, ids)) return;
    despachar({ tipo: "vaciar" });
    nuevos.forEach((id) => despachar({ tipo: "añadir", id }));
  }

  async function guardar(datos: DatosEquipo) {
    setFallo(null);
    setGuardado(null);
    const resultado = await guardarEquipo(token, datos, simulacion ? fetchSimulado(simulacion, datos) : undefined);
    if (resultado.ok) {
      setGuardado(resultado.equipo);
      onGuardado?.(resultado.equipo);
      return;
    }
    const { fallo } = resultado;
    if (fallo.tipo === "http") {
      atenderRechazo(crearErrorHttp(fallo.status, fallo.mensaje));
      if (fallo.status === 400) {
        // Los datos se conservan: el mensaje de la API queda en el formulario para corregir y reenviar.
        setError("root.api", { message: `La API rechazó el equipo: ${fallo.mensaje}` });
        return;
      }
    }
    setFallo({ fallo, datos });
  }

  const campos = useWatch({ control, name: "integrantes" });
  const equipo = heroes.filter((heroe) => elegidos(campos).includes(heroe.id));
  const { coste, potencia, roles } = resumirEquipo(equipo);
  const errorNombre = errors.nombre?.message;
  const errorIntegrantes = errors.integrantes?.root?.message ?? errors.integrantes?.message;
  const errorApi = errors.root?.api?.message;

  return (
    <form onSubmit={handleSubmit(guardar)} aria-label="Guardar equipo en la API" noValidate>
      <p>
        <label htmlFor="equipo-nombre">Nombre del equipo</label>{" "}
        <input
          id="equipo-nombre"
          {...register("nombre")}
          aria-invalid={errorNombre ? true : undefined}
          aria-describedby={errorNombre ? "equipo-nombre-error" : undefined}
        />
      </p>
      {errorNombre && (
        <p id="equipo-nombre-error" className="error-campo">
          {errorNombre}
        </p>
      )}

      <fieldset aria-describedby={errorIntegrantes ? "equipo-integrantes-error" : undefined}>
        <legend>Integrantes (de 2 a 4)</legend>
        {fields.map((campo, indice) => {
          const errorCampo = errors.integrantes?.[indice]?.id?.message;
          const idError = `equipo-integrante-${indice}-error`;
          const describe = [errorCampo && idError, errorIntegrantes && "equipo-integrantes-error"].filter(Boolean);
          return (
            <p key={campo.id}>
              <label htmlFor={`equipo-integrante-${indice}`}>Integrante {indice + 1}</label>{" "}
              <select
                id={`equipo-integrante-${indice}`}
                {...register(`integrantes.${indice}.id`, { onChange: sincronizar })}
                aria-invalid={errorCampo || errorIntegrantes ? true : undefined}
                aria-describedby={describe.length > 0 ? describe.join(" ") : undefined}
              >
                <option value="">Elige un héroe</option>
                {heroes.map((heroe) => (
                  <option key={heroe.id} value={heroe.id}>
                    {heroe.nombre} · {heroe.rol} · {heroe.coste} créditos
                  </option>
                ))}
              </select>{" "}
              <button
                type="button"
                onClick={() => {
                  remove(indice);
                  sincronizar();
                }}
                disabled={fields.length <= 2}
              >
                Quitar integrante {indice + 1}
              </button>
              {errorCampo && (
                <span id={idError} className="error-campo">
                  {" "}
                  {errorCampo}
                </span>
              )}
            </p>
          );
        })}
        <button type="button" onClick={() => append({ id: "" })} disabled={fields.length >= 4}>
          Agregar integrante
        </button>
        {errorIntegrantes && (
          <p id="equipo-integrantes-error" className="error-campo">
            {errorIntegrantes}
          </p>
        )}
      </fieldset>

      <p>
        Coste: {coste}
        {mision ? ` de ${mision.presupuesto}` : ""} créditos · Potencia: {potencia} · Roles:{" "}
        {roles.length > 0 ? roles.join(", ") : "ninguno"}
        {mision ? ` (la misión pide ${mision.rolesRequeridos.join(", ")})` : ""}
      </p>

      <button type="submit" className="boton-primario" disabled={isSubmitting}>
        Guardar equipo
      </button>

      {isSubmitting && <p role="status">Guardando el equipo en la API…</p>}
      {guardado && (
        <p role="status">
          Equipo guardado: «{guardado.nombre}» (n.º {guardado.id}) · {guardado.coste} créditos · potencia{" "}
          {guardado.potencia}
        </p>
      )}
      {errorApi && (
        <p role="alert" className="error-campo">
          {errorApi}
        </p>
      )}
      {fallo && <AvisoFallo fallo={fallo.fallo} reintentar={() => void guardar(fallo.datos)} />}

      {MODO_DESARROLLO && (
        <p>
          <label htmlFor="equipo-simulacion">Simular respuesta de la API (solo desarrollo)</label>{" "}
          <select
            id="equipo-simulacion"
            value={simulacion ?? ""}
            onChange={(evento) => setSimulacion(leerSimulacion(evento.target.value))}
          >
            <option value="">API real</option>
            {OPCIONES_SIMULACION.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.texto}
              </option>
            ))}
          </select>
        </p>
      )}
    </form>
  );
}
