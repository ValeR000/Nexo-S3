import { COMPONENTES, reiniciarRenders, useRenders, type Conteo, type Version } from "./contadorRenders";

function total(conteo: Conteo, version: Version) {
  return COMPONENTES.reduce((suma, componente) => suma + conteo[version][componente], 0);
}

// Panel fuera de las dos versiones: sus propios renders no se cuentan.
export function Medidor() {
  const conteo = useRenders();
  return (
    <section className="medidor" aria-labelledby="titulo-medidor">
      <h2 id="titulo-medidor">Renders por componente</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Componente</th>
            <th scope="col">useReducer + Context</th>
            <th scope="col">Signals</th>
          </tr>
        </thead>
        <tbody>
          {COMPONENTES.map((componente) => (
            <tr key={componente}>
              <th scope="row">{componente}</th>
              <td data-testid={"react-" + componente}>{conteo.react[componente]}</td>
              <td data-testid={"signals-" + componente}>{conteo.signals[componente]}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td data-testid="react-total">{total(conteo, "react")}</td>
            <td data-testid="signals-total">{total(conteo, "signals")}</td>
          </tr>
        </tfoot>
      </table>
      <button type="button" onClick={reiniciarRenders}>
        Poner contadores a cero
      </button>
    </section>
  );
}
