"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { interpretarCatalogo } from "@dominio/catalogo";
import type { Mision } from "@dominio/tipos";
import { useSesion } from "../context/sesion";
import { pedirConToken } from "../lib/http";
import { CondicionesMision } from "./CondicionesMision";
import estilos from "./MisionesCampana.module.css";

const CIUDAD = "https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/ciudad-misiones.png";
// La referencia encuadra la misma imagen de la ciudad en tres zonas distintas, alternando de tarjeta en tarjeta.
const ENCUADRES = ["center 55%", "left 32%", "right 22%"];

const numero = (id: number) => String(id).padStart(2, "0");
const riesgo = (mision: Mision) => (mision.riesgo ? `Riesgo ${mision.riesgo.toLowerCase()}` : "Riesgo por definir");

// Rediseño: rejilla de misiones de la campaña y su expediente en un <dialog> nativo (como BriefingEnDialogo):
// showModal() bloquea la página y encierra el foco, Esc lo cierra (evento "cancel") y al cerrar el foco vuelve al
// botón que lo abrió. La misión cuyo expediente se abrió queda marcada con el borde de acento («En planificación»).
// Todo sale del catálogo que la página ya cargó en el servidor: abrir el expediente no pide nada a la API.
// INC-14: /catalogo solo incluye las misiones que publicó una cuenta si se pide con su token, y el servidor no lo
// tiene (la sesión vive en el navegador). Con sesión, el componente vuelve a pedir /catalogo con Bearer y usa esas
// misiones; sin sesión, o si esa petición falla, se queda con la lista que llegó del servidor.
export function MisionesCampana({ misiones }: { misiones: Mision[] }) {
  const { token, atenderRechazo } = useSesion();
  // La respuesta se guarda con el token que la pidió: si la sesión cambia o se cierra, deja de usarse sin
  // tener que vaciarla dentro del efecto.
  const [propias, setPropias] = useState<{ token: string; misiones: Mision[] } | null>(null);
  const [abierta, setAbierta] = useState<Mision | null>(null);
  const [elegida, setElegida] = useState<number | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const origen = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (abierta && !elemento.open) {
      elemento.showModal();
    } else if (!abierta && elemento.open) {
      elemento.close();
      origen.current?.focus();
    }
  }, [abierta]);

  useEffect(() => {
    if (!token) return;
    // Ignora la respuesta si el token cambió o el componente se desmontó antes de que llegara.
    let vigente = true;
    pedirConToken("/catalogo", token)
      .then((datos) => {
        if (vigente) setPropias({ token, misiones: interpretarCatalogo(datos).misiones });
      })
      .catch((error: unknown) => {
        // Un 401 cierra la sesión como en el resto de la app; cualquier otro fallo deja la lista del servidor.
        if (vigente) atenderRechazo(error);
      });
    return () => {
      vigente = false;
    };
  }, [token, atenderRechazo]);

  const visibles = token && propias?.token === token ? propias.misiones : misiones;

  function abrir(mision: Mision, boton: HTMLButtonElement) {
    origen.current = boton;
    setElegida(mision.id);
    setAbierta(mision);
  }

  const alCancelar = (evento: SyntheticEvent<HTMLDialogElement>) => {
    evento.preventDefault();
    setAbierta(null);
  };

  return (
    <>
      <ul className={estilos.rejilla}>
        {visibles.map((mision, indice) => {
          const activa = elegida === mision.id;
          return (
            <li key={mision.id}>
              <article
                aria-labelledby={`mision-${mision.id}`}
                className={`${estilos.tarjeta} ${activa ? estilos.activa : ""}`}
              >
                <div className={estilos.mini}>
                  <Image
                    src={CIUDAD}
                    alt=""
                    fill
                    sizes="(max-width: 700px) 90vw, (max-width: 1050px) 45vw, 30vw"
                    style={{ objectFit: "cover", objectPosition: ENCUADRES[indice % ENCUADRES.length] }}
                  />
                  <span className={estilos.insignia}>{riesgo(mision)}</span>
                  {activa && <span className={`${estilos.insignia} ${estilos.planificacion}`}>En planificación</span>}
                </div>
                <div className={estilos.contenido}>
                  <p className="kicker">Operación {numero(mision.id)}</p>
                  <h3 id={`mision-${mision.id}`} className={estilos.nombre}>
                    {mision.nombre}
                  </h3>
                  {mision.descripcion && <p className={estilos.descripcion}>{mision.descripcion}</p>}
                  <ul className={estilos.cifras}>
                    <li>
                      <strong>2–4</strong> héroes
                    </li>
                    <li>
                      <strong>{mision.presupuesto}</strong> créditos máx.
                    </li>
                    <li>
                      <strong>{mision.objetivo}</strong> potencia mín.
                    </li>
                  </ul>
                  <p className={estilos.necesitas}>
                    <span>Necesitas</span>
                    {mision.rolesRequeridos.map((rol) => (
                      <span key={rol} className={estilos.chip}>
                        {rol}
                      </span>
                    ))}
                  </p>
                  <button
                    type="button"
                    className={estilos.verBriefing}
                    aria-haspopup="dialog"
                    onClick={(evento) => abrir(mision, evento.currentTarget)}
                  >
                    Ver briefing y requisitos<span className="solo-lectores"> de «{mision.nombre}»</span>{" "}
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogo}
        className={estilos.briefing}
        // Cerrado no tiene contenido: el nombre apunta al título solo cuando existe.
        aria-labelledby={abierta ? "briefing-campana-titulo" : undefined}
        aria-label={abierta ? undefined : "Expediente de misión"}
        onCancel={alCancelar}
      >
        {abierta && (
          <>
            <div className={estilos.portadaBriefing}>
              <Image
                src={CIUDAD}
                alt=""
                fill
                sizes="(max-width: 932px) 100vw, 900px"
                style={{ objectFit: "cover", zIndex: -1 }}
              />
              <button type="button" className={estilos.cerrar} onClick={() => setAbierta(null)}>
                Cerrar <span aria-hidden="true">×</span>
              </button>
              <div className={estilos.titular}>
                <p className="kicker">Expediente de misión / {numero(abierta.id)}</p>
                <h2 id="briefing-campana-titulo">{abierta.nombre}</h2>
                <p>{riesgo(abierta)} · Ciudad Nexo</p>
              </div>
            </div>
            <div className={estilos.cuerpoBriefing}>
              <section aria-labelledby="briefing-objetivo">
                <h3 id="briefing-objetivo">Tu objetivo</h3>
                {abierta.descripcion && <p className={estilos.objetivo}>{abierta.descripcion}</p>}
                <p>Forma un equipo que cumpla todas las condiciones antes de lanzar la operación.</p>
              </section>
              <section aria-labelledby="briefing-condiciones">
                <h3 id="briefing-condiciones">Condiciones para completar la misión</h3>
                <CondicionesMision mision={abierta} />
              </section>
              <section aria-labelledby="briefing-roles">
                <h3 id="briefing-roles">Roles obligatorios</h3>
                <p className={estilos.necesitas}>
                  {abierta.rolesRequeridos.map((rol) => (
                    <span key={rol} className={estilos.chip}>
                      {rol}
                    </span>
                  ))}
                </p>
                <p>Incluye al menos un héroe de cada rol.</p>
              </section>
              <details className={estilos.detalles}>
                <summary>¿Cómo se calcula la potencia?</summary>
                <p>
                  Cada héroe aporta el promedio de su fuerza, inteligencia y velocidad. La potencia del equipo es la
                  suma de esos promedios.
                </p>
              </details>
              <ol className={estilos.pasos}>
                <li>
                  <strong>Elige de 2 a 4 héroes</strong> Recluta en el arsenal sin repetir personajes.
                </li>
                <li>
                  <strong>Ajusta coste y roles</strong> No pases del presupuesto y cubre los roles obligatorios.
                </li>
                <li>
                  <strong>Valida tu formación</strong> Cuando todas las condiciones estén en verde, guarda el equipo.
                </li>
              </ol>
            </div>
            <div className={estilos.accionesBriefing}>
              <p>Cuando lo tengas claro, prepara a tu escuadrón.</p>
              <Link href={`/formacion/${abierta.id}`} className="boton-primario">
                Formar equipo para esta misión <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
