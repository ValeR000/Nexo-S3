import { Suspense, lazy, useState } from "react";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { MAX_EQUIPO, equipoReducer } from "../../../packages/dominio/equipoReducer";
import { cubreRoles, resumirEquipo } from "../../../packages/dominio/resumir";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { useEquipo } from "./EquipoContext";

// Import dinámico: el briefing va en un chunk aparte y solo se descarga al pulsar "Ver briefing".
const BriefingMision = lazy(() => import("./BriefingMision"));

type Props = {
  heroes: Heroe[];
  misiones: Mision[];
  aviso: string;
  avisar: (texto: string) => void;
};

// Panel «Mi equipo»: lee los IDs del equipo desde EquipoContext y busca cada héroe en el catálogo.
export function PanelEquipo({ heroes, misiones, aviso, avisar }: Props) {
  const { ids, despachar } = useEquipo();
  const [misionId, setMisionId] = useState("");
  const [verBriefing, setVerBriefing] = useState(false);
  const equipo = ids.flatMap((id) => {
    const heroe = heroes.find((h) => h.id === id);
    return heroe ? [heroe] : [];
  });
  const mision = misiones.find((m) => String(m.id) === misionId);
  const { nombre: nombreMision, presupuesto } = etiquetaMision(mision);
  const resumen = resumirEquipo(equipo);
  const creditos = sumarCreditos(...equipo.map((h) => h.coste));
  const quitar = (heroe: Heroe) => {
    despachar({ tipo: "retirar", id: heroe.id });
    avisar("Quitaste a " + heroe.nombre);
  };
  const vaciar = () => {
    if (equipoReducer(ids, { tipo: "vaciar" }) === ids) return;
    despachar({ tipo: "vaciar" });
    avisar("Vaciaste el equipo");
  };
  return <section aria-labelledby="titulo-equipo">
    <h2 id="titulo-equipo">Mi equipo ({equipo.length}/{MAX_EQUIPO})</h2>
    {equipo.length === 0 ? <p>Aún no has reclutado ningún héroe</p> : <>
      <ul>{equipo.map((miembro) => <li key={miembro.id}>
        {miembro.nombre} <button onClick={() => quitar(miembro)}>Quitar</button>
      </li>)}</ul>
      <button onClick={vaciar}>Vaciar equipo</button>
    </>}
    <p>Créditos del equipo: {creditos} ·Potencia: {resumen.potencia} · Roles: {resumen.roles.length ? resumen.roles.join(", ") : "ninguno"}</p>
    <p><small>La potencia se calcula al instante con resumirEquipo (síncrono): no espera a la red.</small></p>
    <label htmlFor="elegir-mision">Misión</label>
    <select id="elegir-mision" value={misionId} onChange={(evento) => setMisionId(evento.target.value)}>
      <option value="">Elige una misión</option>
      {misiones.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
    </select>
    {mision && <p>Roles requeridos: {cubreRoles(equipo, mision.rolesRequeridos)
      ? "✔ cubiertos"
      : "✘ faltan: " + mision.rolesRequeridos.filter((rol) => !equipo.some((heroe) => heroe.rol === rol)).join(", ")}</p>}
    <p>Misión: {nombreMision} · Presupuesto: {presupuesto} créditos</p>
    {mision && !verBriefing && <button onClick={() => setVerBriefing(true)}>Ver briefing</button>}
    {mision && verBriefing && <Suspense fallback={<p role="status">Cargando briefing…</p>}>
      <BriefingMision mision={mision} equipo={equipo} />
    </Suspense>}
    <p role="status">{aviso}</p>
  </section>;
}
