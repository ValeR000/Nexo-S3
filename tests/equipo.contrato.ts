export function probarReducer(reducer: (estado: number[], accion: {tipo:string; id?:number})=>number[]): boolean {
  try {
    const iguales = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

    const vacio: number[] = [];
    if (!iguales(reducer(vacio, { tipo: "añadir", id: 1 }), [1]) || !iguales(vacio, [])) return false;

    const base = [1, 2];
    const copiaBase = [...base];
    if (!iguales(reducer(base, { tipo: "añadir", id: 3 }), [1, 2, 3]) || !iguales(base, copiaBase)) return false;

    if (!iguales(reducer([1, 2], { tipo: "añadir", id: 2 }), [1, 2])) return false;

    const lleno = [1, 2, 3, 4];
    const copiaLleno = [...lleno];
    if (!iguales(reducer(lleno, { tipo: "añadir", id: 5 }), [1, 2, 3, 4]) || !iguales(lleno, copiaLleno)) return false;

    const tres = [1, 2, 3];
    const copiaTres = [...tres];
    if (!iguales(reducer(tres, { tipo: "retirar", id: 2 }), [1, 3]) || !iguales(tres, copiaTres)) return false;

    if (!iguales(reducer(lleno, { tipo: "vaciar" }), []) || !iguales(lleno, copiaLleno)) return false;

    return true;
  } catch {
    return false;
  }
}
