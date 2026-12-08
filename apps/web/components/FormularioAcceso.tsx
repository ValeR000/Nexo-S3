"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useSesion } from "../context/sesion";
import { describirError, esErrorHttp, tipoDeFallo } from "../lib/http";

type Modo = "ingresar" | "registrar";

// Texto del error según el estado HTTP (paso 19). La API dice qué falló; aquí se explica qué hacer.
function explicar(error: unknown, modo: Modo): string {
  const mensajeApi = esErrorHttp(error) ? ` La API dice: «${error.mensaje}».` : "";
  if (esErrorHttp(error) && error.status === 401) return `Alias o clave incorrectos.${mensajeApi}`;
  if (esErrorHttp(error) && error.status === 409) {
    return `Ese alias ya está registrado. Elige otro o ingresa con él.${mensajeApi}`;
  }
  if (esErrorHttp(error) && error.status === 400) {
    return `Revisa los datos: el alias lleva de 3 a 40 letras minúsculas, números, guion o guion bajo, y la clave de 10 a 128 caracteres.${mensajeApi}`;
  }
  if (error instanceof TypeError) return "No se pudo conectar con la API. Revisa tu conexión y reintenta.";
  return `No se pudo ${modo === "ingresar" ? "ingresar" : "crear la cuenta"}. ${describirError(error)}`;
}

// Formulario de acceso (paso 19): un solo formulario con dos modos para que solo haya un campo «Alias» y uno
// «Clave» en la página (la prueba E2E los busca por su etiqueta). Ingresar → POST /auth/login;
// Crear cuenta → POST /auth/registro. La sesión queda en el Context, en memoria.
export function FormularioAcceso() {
  const router = useRouter();
  const { iniciar, registrar, operacion, aviso } = useSesion();
  const [modo, setModo] = useState<Modo>("ingresar");
  const [alias, setAlias] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState<unknown>(null);

  async function enviar() {
    setError(null);
    try {
      const datos = { usuario: alias.trim(), clave };
      if (modo === "ingresar") await iniciar(datos);
      else await registrar(datos);
      router.push("/");
    } catch (fallo: unknown) {
      // Los campos no se borran: se corrige lo escrito y se vuelve a enviar.
      setError(fallo);
    }
  }

  function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    void enviar();
  }

  function cambiarModo() {
    setModo(modo === "ingresar" ? "registrar" : "ingresar");
    setError(null);
  }

  const esperando = operacion === "ingresando" || operacion === "registrando";
  const reintentable = error !== null && tipoDeFallo(error) === "reintentable";

  return (
    <form onSubmit={alEnviar} aria-labelledby="titulo-acceso" noValidate>
      <h2 id="titulo-acceso">{modo === "ingresar" ? "Inicia sesión" : "Crea tu cuenta de operador"}</h2>
      {aviso && <p role="status">{aviso}</p>}
      <p>
        <label htmlFor="acceso-alias">Alias</label>{" "}
        <input
          id="acceso-alias"
          value={alias}
          onChange={(evento) => setAlias(evento.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          required
        />
      </p>
      <p>
        <label htmlFor="acceso-clave">Clave</label>{" "}
        <input
          id="acceso-clave"
          type="password"
          value={clave}
          onChange={(evento) => setClave(evento.target.value)}
          autoComplete={modo === "ingresar" ? "current-password" : "new-password"}
          required
        />
      </p>
      <button type="submit" className="boton-primario" disabled={esperando}>
        {modo === "ingresar" ? "Ingresar" : "Crear cuenta"}
      </button>{" "}
      <button type="button" onClick={cambiarModo} disabled={esperando}>
        {modo === "ingresar" ? "No tengo cuenta: registrarme" : "Ya tengo cuenta"}
      </button>
      {operacion === "ingresando" && <p role="status">Ingresando…</p>}
      {operacion === "registrando" && <p role="status">Creando la cuenta…</p>}
      {error !== null && (
        <div role="alert">
          <p>{explicar(error, modo)}</p>
          {reintentable && (
            <button type="button" onClick={() => void enviar()} disabled={esperando}>
              Reintentar
            </button>
          )}
        </div>
      )}
    </form>
  );
}
