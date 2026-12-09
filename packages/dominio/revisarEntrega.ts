export type Evidencia={paso:number;ruta:string;simbolo:string;prueba:string};

export function revisarEntrega(evidencias: Evidencia[]): {lista:boolean; faltantes:number[]} {
  const conteo = new Map<number, number>();
  const completos = new Set<number>();

  for (const evidencia of evidencias) {
    const { paso, ruta, simbolo, prueba } = evidencia;
    if (!Number.isInteger(paso) || paso < 1 || paso > 29) continue;
    conteo.set(paso, (conteo.get(paso) ?? 0) + 1);
    if ([ruta, simbolo, prueba].every((campo) => campo.trim() !== "")) {
      completos.add(paso);
    }
  }

  const faltantes: number[] = [];
  for (let paso = 1; paso <= 29; paso++) {
    if (conteo.get(paso) !== 1 || !completos.has(paso)) faltantes.push(paso);
  }

  return { lista: faltantes.length === 0, faltantes };
}
