import { describe, expect, it, vi } from "vitest";
import { crearCacheCatalogo } from "../apps/web/lib/cacheCatalogo";

// Promesa que la prueba resuelve o rechaza cuando quiere, para ordenar las respuestas a mano.
function diferida<T>() {
  let resolver: (valor: T) => void = () => {};
  let rechazar: (motivo: unknown) => void = () => {};
  const promesa = new Promise<T>((ok, mal) => {
    resolver = ok;
    rechazar = mal;
  });
  return { promesa, resolver, rechazar };
}

describe("crearCacheCatalogo", () => {
  it("dos lecturas simultáneas hacen una sola carga y reciben la misma promesa", async () => {
    const carga = diferida<string[]>();
    const cargar = vi.fn(() => carga.promesa);
    const cache = crearCacheCatalogo(cargar);

    const primera = cache.obtener();
    const segunda = cache.obtener();
    expect(segunda).toBe(primera);
    expect(cargar).toHaveBeenCalledTimes(1);

    carga.resolver(["Voltaria"]);
    await expect(Promise.all([primera, segunda])).resolves.toEqual([["Voltaria"], ["Voltaria"]]);
    // Ya resuelta, sigue en la caché: una tercera lectura tampoco carga.
    await expect(cache.obtener()).resolves.toEqual(["Voltaria"]);
    expect(cargar).toHaveBeenCalledTimes(1);
  });

  it("invalidar fuerza una carga nueva en la siguiente lectura", async () => {
    let version = 0;
    const cargar = vi.fn(async () => ++version);
    const cache = crearCacheCatalogo(cargar);

    await expect(cache.obtener()).resolves.toBe(1);
    cache.invalidar();
    await expect(cache.obtener()).resolves.toBe(2);
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("un error no se queda en la caché: la siguiente lectura reintenta", async () => {
    const cargar = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce("catálogo");
    const cache = crearCacheCatalogo(cargar);

    await expect(cache.obtener()).rejects.toThrow("Failed to fetch");
    await expect(cache.obtener()).resolves.toBe("catálogo");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("una carga pendiente antigua no pisa a la nueva (ni al fallar ni al terminar tarde)", async () => {
    const vieja = diferida<string>();
    const nueva = diferida<string>();
    const cargar = vi.fn<() => Promise<string>>().mockReturnValueOnce(vieja.promesa).mockReturnValueOnce(nueva.promesa);
    const cache = crearCacheCatalogo(cargar);

    const antigua = cache.obtener();
    cache.invalidar();
    const actual = cache.obtener();
    expect(actual).not.toBe(antigua);

    // La vieja falla después de invalidar: no debe borrar la carga nueva de la caché.
    vieja.rechazar(new Error("respuesta vieja"));
    await expect(antigua).rejects.toThrow("respuesta vieja");
    expect(cache.obtener()).toBe(actual);

    nueva.resolver("datos nuevos");
    await expect(cache.obtener()).resolves.toBe("datos nuevos");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("una carga vieja que termina tarde con datos no reemplaza a la nueva", async () => {
    const vieja = diferida<string>();
    const nueva = diferida<string>();
    const cargar = vi.fn<() => Promise<string>>().mockReturnValueOnce(vieja.promesa).mockReturnValueOnce(nueva.promesa);
    const cache = crearCacheCatalogo(cargar);

    cache.obtener();
    cache.invalidar();
    const actual = cache.obtener();
    nueva.resolver("nueva");
    vieja.resolver("vieja");
    await expect(actual).resolves.toBe("nueva");
    await expect(cache.obtener()).resolves.toBe("nueva");
  });
});
