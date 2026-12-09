export async function comprobarPublicacion(frontend: string, api: string): Promise<{lista:boolean; frontend:number|null; api:number|null}> {
  const quitarBarra = (url: string) => url.replace(/\/+$/, "");

  const estado = async (url: string): Promise<number | null> => {
    try {
      const respuesta = await fetch(url);
      return respuesta.status;
    } catch {
      return null;
    }
  };

  const [estadoFrontend, estadoApi] = await Promise.all([
    estado(`${quitarBarra(frontend)}/catalogo`),
    estado(`${quitarBarra(api)}/salud`),
  ]);

  return {
    lista: estadoFrontend === 200 && estadoApi === 200,
    frontend: estadoFrontend,
    api: estadoApi,
  };
}
