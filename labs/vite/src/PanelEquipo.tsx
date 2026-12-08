import { Suspense, lazy, useState } from "react";
import type { Heroe, Mision } from "@dominio/tipos";
import { cubreRoles, resumirEquipo } from "@dominio/resumir";
import { sumarCreditos } from "@dominio/reclutar";
import { etiquetaMision } from "@dominio/etiqueta";
import { MAX_EQUIPO, useEquipo } from "./EquipoContext";
import { BorradorEquipo } from "./BorradorEquipo";
import { useCalculadoraPotencia } from "./potencia";
import { Aviso, type VarianteAviso } from "./ui/Aviso";

// Import dinámico: el briefing va en un chunk aparte y solo se descarga al pulsar "Ver briefing".
const BriefingMision = lazy(() => import("./BriefingMision"));

type Props = {
  heroes: Heroe[];
  misiones: Mision[];
  misionId: number | null;
  elegirMision: (mision: number | null) => void;
  mensaje: { variante: VarianteAviso; texto: string };
  avisar: (texto: string, variante?: VarianteAviso) => void;
};

// Panel «Mi equipo»: lee los IDs del equipo desde EquipoContext y busca cada héroe en el catálogo
// (no guarda copia de los héroes). La misión elegida llega de la URL a través de Catalogo.
export function PanelEquipo({ heroes, misiones, misionId, elegirMision, mensaje, avisar }: Props) {
  const { ids, despachar } = useEquipo();
  const [verBriefing, setVerBriefing] = useState(false);
  const calculadora = useCalculadoraPotencia();
  const equipo = ids.flatMap((id) => {
    const heroe = heroes.find((h) => h.id === id);
    return heroe ? [heroe] : [];
  });
  const mision = misiones.find((m) => m.id === misionId);
  const { nombre: nombreMision, presupuesto } = etiquetaMision(mision);
  const resumen = resumirEquipo(equipo);
  const creditos = sumarCreditos(...equipo.map((h) => h.coste));
  const quitar = (heroe: Heroe) => {
    despachar({ tipo: "retirar", id: heroe.id });
    avisar("Quitaste a " + heroe.nombre);
  };
  const vaciar = () => {
    if (ids.length === 0) return;
    despachar({ tipo: "vaciar" });
    avisar("Vaciaste el equipo");
  };
  return (
    <section aria-labelledby="titulo-equipo">
      <h2 id="titulo-equipo">
        Mi equipo ({equipo.length}/{MAX_EQUIPO})
      </h2>
      {equipo.length === 0 ? (
        <p className="vacio">
          Aún no has reclutado ningún héroe. Abre la ficha de un héroe del catálogo y pulsa «Reclutar».
        </p>
      ) : (
        <>
          <ul>
            {equipo.map((miembro) => (
              <li key={miembro.id}>
                {miembro.nombre}{" "}
                <button type="button" onClick={() => quitar(miembro)}>
                  Quitar
                </button>
              </li>
            ))}
          </ul>
          <div className="acciones">
            <button type="button" onClick={vaciar}>
              Vaciar equipo
            </button>
          </div>
        </>
      )}
      <p>
        Créditos del equipo: {creditos} · Potencia: {calculadora ? calculadora.potencia(equipo) : resumen.potencia} ·
        Roles: {resumen.roles.length ? resumen.roles.join(", ") : "ninguno"}
      </p>
      <p>
        <small>
          Motor de la potencia: {calculadora ? calculadora.motor : "JS (cargando WASM…)"}
          {calculadora?.motivo && " · " + calculadora.motivo}
        </small>
      </p>
      <label htmlFor="elegir-mision">Misión</label>
      <select
        id="elegir-mision"
        value={misionId ?? ""}
        onChange={(evento) => elegirMision(evento.target.value ? Number(evento.target.value) : null)}
      >
        <option value="">Elige una misión</option>
        {misiones.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nombre}
          </option>
        ))}
      </select>
      {mision && (
        <p>
          Roles requeridos:{" "}
          {cubreRoles(equipo, mision.rolesRequeridos)
            ? "✔ cubiertos"
            : "✘ faltan: " +
              mision.rolesRequeridos.filter((rol) => !equipo.some((heroe) => heroe.rol === rol)).join(", ")}
        </p>
      )}
      <p>
        Misión: {nombreMision} · Presupuesto: {presupuesto} créditos
      </p>
      {mision && !verBriefing && (
        <button type="button" onClick={() => setVerBriefing(true)}>
          Ver briefing
        </button>
      )}
      {mision && verBriefing && (
        <Suspense fallback={<p role="status">Cargando briefing…</p>}>
          <BriefingMision mision={mision} equipo={equipo} />
        </Suspense>
      )}
      <Aviso variante={mensaje.variante}>{mensaje.texto}</Aviso>
      <BorradorEquipo />
    </section>
  );
}
