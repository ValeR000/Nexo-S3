import { describe, expect, it } from "vitest";
import { effect, signal } from "@preact/signals-core";
import type { Heroe } from "../packages/dominio/tipos";
import { crearEquipoSignals, crearPotencia } from "../labs/signals/src/equipo";
import { HEROES } from "../labs/signals/src/heroes";
import { presupuestoReducer } from "../labs/signals/src/presupuestoReducer";

function heroe(nombre: string): Heroe {
  const encontrado = HEROES.find((h) => h.nombre === nombre);
  if (!encontrado) throw new Error("No está en la lista fija: " + nombre);
  return encontrado;
}

describe("crearPotencia", () => {
  it("se deriva de la lista y cambia cuando la lista cambia", () => {
    const heroes = signal<Heroe[]>([]);
    const potencia = crearPotencia(heroes);
    expect(potencia.value).toBe(0);

    heroes.value = [heroe("Voltaria")]; // (45 + 50 + 40) / 3 = 45
    expect(potencia.value).toBe(45);

    heroes.value = [heroe("Voltaria"), heroe("Órbita"), heroe("Cobalto")]; // 45 + 61.33 + 77.67 = 184
    expect(potencia.value).toBe(184);
  });

  it("redondea al final, no héroe por héroe", () => {
    // Órbita 61.33 + Bruma 77.33 = 138.67 → 139. Redondeando cada uno saldría 61 + 77 = 138.
    const heroes = signal<Heroe[]>([heroe("Órbita"), heroe("Bruma")]);
    expect(crearPotencia(heroes).value).toBe(139);
  });
});

describe("crearEquipoSignals", () => {
  it("reclutar y retirar actualizan saldo, potencia y lista", () => {
    const equipo = crearEquipoSignals(100);
    equipo.reclutar(heroe("Voltaria"));
    equipo.reclutar(heroe("Órbita"));
    equipo.reclutar(heroe("Cobalto"));
    expect(equipo.disponible.value).toBe(25);
    expect(equipo.potencia.value).toBe(184);

    equipo.retirar(0); // Voltaria
    expect(equipo.heroes.value.map((h) => h.nombre)).toEqual(["Órbita", "Cobalto"]);
    expect(equipo.disponible.value).toBe(43);
    expect(equipo.potencia.value).toBe(139);
  });

  it("cada acción avisa una sola vez a quien lee saldo y potencia (batch)", () => {
    const equipo = crearEquipoSignals(100);
    const vistos: string[] = [];
    const cancelar = effect(() => {
      vistos.push(equipo.disponible.value + "/" + equipo.potencia.value);
    });

    equipo.reclutar(heroe("Voltaria"));
    equipo.retirar(0);
    cancelar();

    // Sin batch habría un aviso intermedio con la potencia nueva y el saldo viejo («100/45»).
    expect(vistos).toEqual(["100/0", "82/45", "100/0"]);
  });

  it("dos equipos no comparten estado", () => {
    const a = crearEquipoSignals(100);
    const b = crearEquipoSignals(100);
    a.reclutar(heroe("Bruma"));
    expect(a.disponible.value).toBe(61);
    expect(b.disponible.value).toBe(100);
    expect(b.potencia.value).toBe(0);
  });
});

describe("presupuestoReducer (versión React)", () => {
  it("da los mismos números que la versión con signals", () => {
    let estado = presupuestoReducer([], { tipo: "reclutar", heroe: heroe("Voltaria") });
    estado = presupuestoReducer(estado, { tipo: "reclutar", heroe: heroe("Órbita") });
    const antes = estado;
    estado = presupuestoReducer(estado, { tipo: "retirar", indice: 0 });
    expect(estado.map((h) => h.nombre)).toEqual(["Órbita"]);
    expect(antes).toHaveLength(2); // no muta el estado anterior
  });
});
