import type { Heroe } from "@dominio/tipos";

// Piezas visuales compartidas: las dos versiones pintan exactamente la misma pantalla
// y solo cambia de dónde sale el estado.

export function ListaCatalogo({ heroes, onReclutar }: { heroes: Heroe[]; onReclutar: (heroe: Heroe) => void }) {
  return (
    <div className="bloque">
      <h3>Catálogo</h3>
      <ul className="lista">
        {heroes.map((heroe) => (
          <li key={heroe.id}>
            <button type="button" onClick={() => onReclutar(heroe)}>
              Reclutar {heroe.nombre} · {heroe.coste}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FichaSaldo({ disponible, limite }: { disponible: number; limite: number }) {
  return (
    <div className="bloque">
      <h3>Saldo</h3>
      <p className={disponible < 0 ? "cifra excedido" : "cifra"}>
        Disponible: <strong>{disponible}</strong> de {limite}
      </p>
      {disponible < 0 && <p className="excedido">Te pasas del presupuesto.</p>}
    </div>
  );
}

export function FichaPotencia({ potencia }: { potencia: number }) {
  return (
    <div className="bloque">
      <h3>Potencia</h3>
      <p className="cifra">
        Potencia: <strong>{potencia}</strong>
      </p>
    </div>
  );
}

export function ListaEquipo({ heroes, onRetirar }: { heroes: Heroe[]; onRetirar: (indice: number) => void }) {
  return (
    <div className="bloque">
      <h3>Equipo ({heroes.length})</h3>
      {heroes.length === 0 ? (
        <p>Equipo vacío.</p>
      ) : (
        <ul className="lista">
          {heroes.map((heroe, indice) => (
            // Un héroe puede repetirse: la posición forma parte de la clave.
            <li key={indice + "-" + heroe.id}>
              {heroe.nombre} · {heroe.coste}{" "}
              <button type="button" onClick={() => onRetirar(indice)}>
                Retirar {heroe.nombre}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
