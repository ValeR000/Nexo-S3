import { useReducer, useState } from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import { EquipoContext } from "./EquipoContext";
import { Catalogo } from "./Catalogo";

const API_URL =import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

export function App() {
  // El equipo vive aquí, por encima del catálogo: sobrevive cuando el catálogo se oculta.
  const [ids, despachar] = useReducer(equipoReducer, []);
  const [verCatalogo, setVerCatalogo] = useState(true);
  return <EquipoContext.Provider value={{ ids, despachar }}>
    <main>
      <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
      <button onClick={() => setVerCatalogo((visible) => !visible)}>{verCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}</button>
      {verCatalogo
        ? <Catalogo url={API_URL} />
        : <p role="status">Catálogo oculto · tu equipo conserva {ids.length} héroe{ids.length === 1 ? "" : "s"}</p>}
    </main>
  </EquipoContext.Provider>;
}
