"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import type { Lugar } from "@dominio/esquemas";
import { ROLES, esquemaMisionEntrada } from "@dominio/formularios";
import type { Mision } from "@dominio/tipos";
import { useSesion } from "../context/sesion";
import { describirError, esErrorHttp, tipoDeFallo } from "../lib/http";
import { publicarMision } from "../lib/misiones";

type CamposMision = z.input<typeof esquemaMisionEntrada>;
type DatosMision = z.output<typeof esquemaMisionEntrada>;
type Fallo = { error: unknown; datos: DatosMision };

// Atributos de accesibilidad de un campo con su error al lado.
function describir(error: string | undefined, id: string) {
  return { "aria-invalid": error ? true : undefined, "aria-describedby": error ? id : undefined };
}

function ErrorCampo({ id, mensaje }: { id: string; mensaje: string | undefined }) {
  if (!mensaje) return null;
  return (
    <p id={id} className="error-campo">
      {mensaje}
    </p>
  );
}

// «Publicar misión» (paso 20, vista de coordinación): React Hook Form + zodResolver(esquemaMisionEntrada), según el
// contrato «MisionEntrada» del openapi. Solo envía si la validación pasa. La API decide el permiso:
// 403 → «Acceso denegado»; 400 → su mensaje en el formulario (setError) sin borrar lo escrito; 401 → login.
// Tras un 201, router.refresh() vacía la caché del router del cliente: sin eso, volver a la Campaña con un
// enlace mostraba la lista que el navegador ya tenía, sin la misión nueva, aunque la API ya la devolvía.
export function FormularioMision({ lugares }: { lugares: Lugar[] }) {
  const { token, atenderRechazo } = useSesion();
  const router = useRouter();
  const [publicada, setPublicada] = useState<Mision | null>(null);
  const [fallo, setFallo] = useState<Fallo | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CamposMision, unknown, DatosMision>({
    resolver: zodResolver(esquemaMisionEntrada),
    defaultValues: { nombre: "", rolesRequeridos: [] },
  });

  async function publicar(datos: DatosMision) {
    setFallo(null);
    setPublicada(null);
    try {
      const mision = await publicarMision(token, datos);
      setPublicada(mision);
      reset({ nombre: "", rolesRequeridos: [] });
      router.refresh();
    } catch (error: unknown) {
      if (atenderRechazo(error)) return;
      if (esErrorHttp(error) && error.status === 400) {
        setError("root.api", { message: `La API rechazó la misión: ${error.mensaje}` });
        return;
      }
      setFallo({ error, datos });
    }
  }

  const e = {
    nombre: errors.nombre?.message,
    lugarId: errors.lugarId?.message,
    presupuesto: errors.presupuesto?.message,
    objetivo: errors.objetivo?.message,
    roles: errors.rolesRequeridos?.message ?? errors.rolesRequeridos?.root?.message,
  };

  return (
    <form onSubmit={handleSubmit(publicar)} aria-label="Publicar misión" noValidate>
      <p>
        <label htmlFor="mision-nombre">Nombre de la misión</label>{" "}
        <input id="mision-nombre" {...register("nombre")} {...describir(e.nombre, "mision-nombre-error")} />
      </p>
      <ErrorCampo id="mision-nombre-error" mensaje={e.nombre} />

      <p>
        <label htmlFor="mision-lugar">Lugar</label>{" "}
        <select
          id="mision-lugar"
          defaultValue=""
          {...register("lugarId", { valueAsNumber: true })}
          {...describir(e.lugarId, "mision-lugar-error")}
        >
          <option value="">Elige un lugar</option>
          {lugares.map((lugar) => (
            <option key={lugar.id} value={lugar.id}>
              {lugar.nombre}
            </option>
          ))}
        </select>
      </p>
      {lugares.length === 0 && <p>No se pudieron cargar los lugares del catálogo. Recarga la página.</p>}
      <ErrorCampo id="mision-lugar-error" mensaje={e.lugarId} />

      <p>
        <label htmlFor="mision-presupuesto">Presupuesto (1 a 1000)</label>{" "}
        <input
          id="mision-presupuesto"
          type="number"
          inputMode="numeric"
          {...register("presupuesto", { valueAsNumber: true })}
          {...describir(e.presupuesto, "mision-presupuesto-error")}
        />
      </p>
      <ErrorCampo id="mision-presupuesto-error" mensaje={e.presupuesto} />

      <p>
        <label htmlFor="mision-objetivo">Objetivo de potencia (1 a 400)</label>{" "}
        <input
          id="mision-objetivo"
          type="number"
          inputMode="numeric"
          {...register("objetivo", { valueAsNumber: true })}
          {...describir(e.objetivo, "mision-objetivo-error")}
        />
      </p>
      <ErrorCampo id="mision-objetivo-error" mensaje={e.objetivo} />

      <fieldset aria-describedby={e.roles ? "mision-roles-error" : undefined}>
        <legend>Roles requeridos</legend>
        {ROLES.map((rol) => (
          <label key={rol}>
            <input
              type="checkbox"
              value={rol}
              {...register("rolesRequeridos")}
              aria-invalid={e.roles ? true : undefined}
            />{" "}
            {rol}{" "}
          </label>
        ))}
        <ErrorCampo id="mision-roles-error" mensaje={e.roles} />
      </fieldset>

      <button type="submit" className="boton-primario" disabled={isSubmitting}>
        Publicar misión
      </button>

      {isSubmitting && <p role="status">Publicando la misión…</p>}
      {publicada && (
        <p role="status">
          Misión publicada: «{publicada.nombre}» (n.º {publicada.id}) · presupuesto {publicada.presupuesto} · objetivo{" "}
          {publicada.objetivo}
        </p>
      )}
      {errors.root?.api?.message && (
        <p role="alert" className="error-campo">
          {errors.root.api.message}
        </p>
      )}
      {fallo && (
        <div role="alert">
          {esErrorHttp(fallo.error) && fallo.error.status === 403 ? (
            <p>
              <strong>Acceso denegado:</strong> solo una cuenta coordinadora puede publicar misiones. La API respondió
              403 («{fallo.error.mensaje}»).
            </p>
          ) : (
            <p>No se pudo publicar la misión. {describirError(fallo.error)}</p>
          )}
          {tipoDeFallo(fallo.error) === "reintentable" && (
            <button type="button" onClick={() => void publicar(fallo.datos)}>
              Reintentar
            </button>
          )}
        </div>
      )}
    </form>
  );
}
