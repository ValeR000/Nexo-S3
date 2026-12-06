export async function cargarJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const respuesta = await fetch(url, { signal });
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al cargar ${url}`);
  }
  return respuesta.json() as Promise<T>;
}
