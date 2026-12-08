import { describe, expect, it } from "vitest";
import { effect } from "@preact/signals-core";
import { crearPresupuesto } from "../labs/signals/src/presupuesto";

describe("crearPresupuesto (signals)", () => {
  it("empieza con todo el límite disponible", () => {
    expect(crearPresupuesto(100).disponible.value).toBe(100);
  });

  it("el saldo se deriva solo al añadir y al retirar", () => {
    const presupuesto = crearPresupuesto(100);
    presupuesto.añadir(18);
    presupuesto.añadir(25);
    presupuesto.añadir(32);
    expect(presupuesto.disponible.value).toBe(25);

    presupuesto.retirar(1); // quita el 25 (posición 1)
    expect(presupuesto.costes.value).toEqual([18, 32]);
    expect(presupuesto.disponible.value).toBe(50);
  });

  it("puede quedar en negativo: el presupuesto calcula, no bloquea", () => {
    const presupuesto = crearPresupuesto(30);
    presupuesto.añadir(39);
    expect(presupuesto.disponible.value).toBe(-9);
  });

  it("añadir y retirar crean arrays nuevos sin mutar el anterior", () => {
    const presupuesto = crearPresupuesto(100);
    presupuesto.añadir(18);
    const antes = presupuesto.costes.value;

    presupuesto.añadir(25);
    expect(presupuesto.costes.value).not.toBe(antes);
    expect(antes).toEqual([18]);

    const conDos = presupuesto.costes.value;
    presupuesto.retirar(0);
    expect(presupuesto.costes.value).not.toBe(conDos);
    expect(conDos).toEqual([18, 25]);
    expect(presupuesto.costes.value).toEqual([25]);
  });

  it("retirar una posición que no existe deja el saldo igual", () => {
    const presupuesto = crearPresupuesto(100);
    presupuesto.añadir(18);
    presupuesto.retirar(5);
    expect(presupuesto.disponible.value).toBe(82);
  });

  it("dos presupuestos son independientes", () => {
    const a = crearPresupuesto(100);
    const b = crearPresupuesto(60);
    a.añadir(40);
    b.añadir(10);
    b.añadir(5);
    a.retirar(0);

    expect(a.disponible.value).toBe(100);
    expect(b.disponible.value).toBe(45);
    expect(a.costes.value).toEqual([]);
    expect(b.costes.value).toEqual([10, 5]);
  });

  it("effect recibe cada cambio de disponible y deja de recibirlos al cancelarlo", () => {
    const presupuesto = crearPresupuesto(100);
    const vistos: number[] = [];
    const cancelar = effect(() => {
      vistos.push(presupuesto.disponible.value);
    });

    presupuesto.añadir(18);
    presupuesto.añadir(25);
    presupuesto.retirar(0);
    cancelar();
    presupuesto.añadir(10);

    expect(vistos).toEqual([100, 82, 57, 75]);
  });

  it("subscribe avisa del cambio y no avisa si el valor derivado no cambia", () => {
    const presupuesto = crearPresupuesto(100);
    const vistos: number[] = [];
    const cancelar = presupuesto.disponible.subscribe((valor) => vistos.push(valor));

    presupuesto.añadir(20);
    presupuesto.añadir(0); // costes cambia, pero disponible sigue en 80: no hay aviso
    presupuesto.retirar(0);
    cancelar();

    expect(vistos).toEqual([100, 80, 100]);
  });

  it("disponible es solo lectura: se cambia con añadir y retirar", () => {
    const presupuesto = crearPresupuesto(100);
    // TypeScript ya rechaza `disponible.value = 0` (ReadonlySignal); en ejecución la escritura no tiene efecto.
    expect(Reflect.set(presupuesto.disponible, "value", 0)).toBe(false);
    expect(presupuesto.disponible.value).toBe(100);
  });
});
