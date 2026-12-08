export function crearCacheCatalogo<T>(cargar: ()=>Promise<T>): {obtener:()=>Promise<T>; invalidar:()=>void} {
  let promesa: Promise<T> | null = null;

  const obtener = (): Promise<T> => {
    if (promesa) return promesa;
    const actual = cargar();
    promesa = actual;
    actual.catch(() => {
      if (promesa === actual) promesa = null;
    });
    return actual;
  };

  const invalidar = () => {
    promesa = null;
  };

  return { obtener, invalidar };
}
