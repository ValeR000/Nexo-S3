import { Medidor } from "./Medidor";
import { VersionReact } from "./VersionReact";
import { VersionSignals } from "./VersionSignals";

export function App() {
  return (
    <main>
      <h1>Laboratorio de signals · presupuesto del equipo</h1>
      <p>
        Las dos columnas son la misma pantalla. Pon los contadores a cero y haz las mismas acciones en las dos: reclutar
        Voltaria, Órbita y Cobalto, y retirar a Voltaria.
      </p>
      <div className="versiones">
        <section aria-labelledby="titulo-react">
          <h2 id="titulo-react">useReducer + Context</h2>
          <VersionReact />
        </section>
        <section aria-labelledby="titulo-signals">
          <h2 id="titulo-signals">Signals</h2>
          <VersionSignals />
        </section>
      </div>
      <Medidor />
    </main>
  );
}
