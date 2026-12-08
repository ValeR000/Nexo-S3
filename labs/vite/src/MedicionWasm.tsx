import { useState } from "react";
import { medirWasm, REPETICIONES, type ResultadoMedicion } from "./medirWasm";
import { Aviso } from "./ui/Aviso";

const ms = (valor: number) => valor.toFixed(4) + " ms";

// Página de medición (?medir=wasm). Va en un chunk aparte: la app normal no la descarga.
export default function MedicionWasm() {
  const [estado, setEstado] = useState<"inicio" | "midiendo" | "error">("inicio");
  const [resultado, setResultado] = useState<ResultadoMedicion | null>(null);
  const [error, setError] = useState("");

  const medir = async () => {
    setEstado("midiendo");
    try {
      setResultado(await medirWasm(import.meta.env.BASE_URL + "potencia.wasm"));
      setEstado("inicio");
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : String(fallo));
      setEstado("error");
    }
  };

  return (
    <section aria-labelledby="titulo-medicion">
      <h2 id="titulo-medicion">Medición WASM frente a JS</h2>
      <p>
        Mediana de {REPETICIONES} repeticiones; tiempos por pasada sobre los N equipos. Cierra otras pestañas y no
        toques la página mientras mide.
      </p>
      <button type="button" onClick={medir} disabled={estado === "midiendo"}>
        {estado === "midiendo" ? "Midiendo…" : "Medir"}
      </button>
      {estado === "error" && <Aviso variante="error">{error}</Aviso>}
      {resultado && (
        <>
          <ul data-testid="medicion-carga">
            <li>Descarga + compilación + instanciación: {ms(resultado.carga)}</li>
            <li>
              Tamaño del binario: {resultado.tamano} B · transferidos por la red: {resultado.transferidos} B (con
              cabeceras HTTP)
            </li>
          </ul>
          <table data-testid="medicion-calculos">
            <thead>
              <tr>
                <th scope="col">Equipos</th>
                <th scope="col">JS (resumirEquipo)</th>
                <th scope="col">JS (mismo bucle)</th>
                <th scope="col">WASM</th>
                <th scope="col">Mismo resultado</th>
              </tr>
            </thead>
            <tbody>
              {resultado.calculos.map((fila) => (
                <tr key={fila.equipos}>
                  <th scope="row">{fila.equipos.toLocaleString("es")}</th>
                  <td>{ms(fila.js)}</td>
                  <td>{ms(fila.jsBucle)}</td>
                  <td>{ms(fila.wasm)}</td>
                  <td>{fila.iguales ? "sí" : "no"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <pre data-testid="medicion-json">{JSON.stringify(resultado)}</pre>
        </>
      )}
    </section>
  );
}
