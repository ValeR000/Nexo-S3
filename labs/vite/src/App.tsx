import { Suspense, lazy, useEffect, useReducer, useState } from "react";
import { equipoReducer } from "@dominio/equipoReducer";
import { CLAVE_EQUIPO, leerEquipoGuardado, serializarEquipo } from "@dominio/equipoGuardado";
import { validarUrlApi } from "@dominio/entorno";
import { EquipoContext } from "./EquipoContext";
import { Catalogo } from "./Catalogo";
import { Aviso } from "./ui/Aviso";

// Página de medición WASM frente a JS (?medir=wasm): import dinámico, la app normal no la descarga.
const MedicionWasm = lazy(() => import("./MedicionWasm"));
const MEDIR_WASM = new URLSearchParams(window.location.search).get("medir") === "wasm";

// La URL de la API v1 sale del entorno (.env); no hay valor de reserva escondido en el código.
const API = validarUrlApi(import.meta.env.VITE_NEXO_API);

// localStorage puede lanzar (almacenamiento bloqueado o lleno): en ese caso el equipo funciona sin persistir.
function leerAlmacen(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_EQUIPO);
  } catch {
    return null;
  }
}

function guardarAlmacen(ids: number[]) {
  const texto = serializarEquipo(ids);
  try {
    if (texto === null) window.localStorage.removeItem(CLAVE_EQUIPO);
    else window.localStorage.setItem(CLAVE_EQUIPO, texto);
  } catch {
    // Sin almacenamiento disponible: el equipo sigue en memoria.
  }
}

export function App() {
  // Estado local: el equipo vive aquí, por encima del catálogo, y sobrevive cuando el catálogo se oculta.
  // El tercer argumento lee localStorage una sola vez al montar, validado (si no es válido, empieza vacío).
  const [ids, despachar] = useReducer(equipoReducer, null, () => leerEquipoGuardado(leerAlmacen()));
  const [verCatalogo, setVerCatalogo] = useState(true);
  // Cada cambio del equipo se guarda; con el equipo vacío («Vaciar equipo») se borra la clave.
  useEffect(() => guardarAlmacen(ids), [ids]);
  return (
    <EquipoContext.Provider value={{ ids, despachar }}>
      <main>
        {/* Portada con las clases globales de packages/estilos/base.css (paso 33). */}
        <header className="superficie">
          <p className="kicker">Reto 04 / Mi laboratorio</p>
          <h1>NEXO</h1>
          <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
        </header>
        <button
          type="button"
          className="boton-primario"
          aria-expanded={verCatalogo}
          onClick={() => setVerCatalogo((visible) => !visible)}
        >
          {verCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
        </button>
        {MEDIR_WASM && (
          <Suspense fallback={<p role="status">Cargando la medición…</p>}>
            <MedicionWasm />
          </Suspense>
        )}
        {!API.ok ? (
          <Aviso variante="error">{API.mensaje}</Aviso>
        ) : verCatalogo ? (
          <Catalogo url={API.url} />
        ) : (
          <Aviso variante="info">
            Catálogo oculto · tu equipo conserva {ids.length} héroe{ids.length === 1 ? "" : "s"}
          </Aviso>
        )}
      </main>
    </EquipoContext.Provider>
  );
}
