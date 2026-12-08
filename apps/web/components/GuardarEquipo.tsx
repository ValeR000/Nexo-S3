"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { resumirEquipo } from "@dominio/resumir";
import type { Equipo, Heroe, Mision } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo } from "../lib/equipos";
import { esquemaGuardarEquipo, type CamposEquipo } from "../lib/formularioEquipo";
import { describirError, esErrorHttp } from "../lib/http";

type Props = {
  heroes: Heroe[];
  // Misión de la formación; si no existe en el catálogo no hay validación cruzada.
  mision: Mision | undefined;
  onGuardado?: (equipo: Equipo) => void;
};

type DatosEquipo = z.output<ReturnType<typeof esquemaGuardarEquipo>>;
type FalloEnvio = { status: number | null; mensaje: string; datos: DatosEquipo };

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
// handleSubmit solo llama a crearEquipo si la validación pasa; un 400 de la API vuelve al formulario con setError.
export function GuardarEquipo({ heroes, mision, onGuardado }: Props) {
  const { ids, despachar } = useEquipo();
  const { token, atenderRechazo } = useSesion();
  const [guardado, setGuardado] = useState<Equipo | null>(null);
  const [fallo, setFallo] = useState<FalloEnvio | null>(null);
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
    try {
      const equipo = await crearEquipo(token, datos);
      setGuardado(equipo);
      onGuardado?.(equipo);
    } catch (error: unknown) {
      atenderRechazo(error);
      if (esErrorHttp(error) && error.status === 400) {
        // Los datos se conservan: el mensaje de la API queda en el formulario para corregir y reenviar.
        setError("root.api", { message: `La API rechazó el equipo: ${error.mensaje}` });
        return;
      }
      setFallo({ status: esErrorHttp(error) ? error.status : null, mensaje: describirError(error), datos });
    }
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
      {fallo && (
        <div role="alert">
          <p>No se pudo guardar. {fallo.mensaje}</p>
          {fallo.status === 401 && <Link href="/ingresar">Ingresa para guardar tu equipo</Link>}
          {/* Red caída o error del servidor (5xx): tiene sentido reintentar lo mismo. 401 necesita otra sesión. */}
          {(fallo.status === null || fallo.status >= 500) && (
            <button type="button" onClick={() => void guardar(fallo.datos)}>
              Reintentar
            </button>
          )}
        </div>
      )}
    </form>
  );
}
