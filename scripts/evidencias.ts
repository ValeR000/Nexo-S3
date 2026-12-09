// Lee docs/evidencias.md y arma las 29 evidencias que revisa revisarEntrega (paso 29).
// Funciones puras (sin leer disco): el ejecutable scripts/revisar-entrega.ts les pasa el texto y cómo saber si una
// ruta existe, y las pruebas les pasan textos de ejemplo.
import type { Evidencia } from "../packages/dominio/revisarEntrega";

// Temas en el orden del enunciado: 3.1…3.9, 4.1…4.6, 5.1…5.8 y 6.1…6.6. Su posición (1–29) es el «paso» que
// espera revisarEntrega. En docs/evidencias.md cada sección se titula «## <número> · <tema>», por ejemplo
// «## 3.5 · Gestores de paquetes».
export const TEMAS: readonly { numero: string; titulo: string }[] = [
  { numero: "3.1", titulo: "Funciones síncronas y asíncronas" },
  { numero: "3.2", titulo: "Funciones flecha y anónimas" },
  { numero: "3.3", titulo: "Recorrer arrays y objetos" },
  { numero: "3.4", titulo: "Spread y rest" },
  { numero: "3.5", titulo: "Gestores de paquetes" },
  { numero: "3.6", titulo: "JavaScript moderno" },
  { numero: "3.7", titulo: "TypeScript profundizado" },
  { numero: "3.8", titulo: "Tooling y flujo de desarrollo" },
  { numero: "3.9", titulo: "Testing frontend" },
  { numero: "4.1", titulo: "Primer proyecto React y Vite" },
  { numero: "4.2", titulo: "Hooks desde cero" },
  { numero: "4.3", titulo: "Arquitecturas de rendering" },
  { numero: "4.4", titulo: "Meta-frameworks" },
  { numero: "4.5", titulo: "Reactividad y signals" },
  { numero: "4.6", titulo: "Componentes UI modernos" },
  { numero: "5.1", titulo: "Servicios web" },
  { numero: "5.2", titulo: "REST API" },
  { numero: "5.3", titulo: "GraphQL" },
  { numero: "5.4", titulo: "APIs type-safe" },
  { numero: "5.5", titulo: "Formatos de intercambio" },
  { numero: "5.6", titulo: "Gestión de estado global" },
  { numero: "5.7", titulo: "Formularios complejos" },
  { numero: "5.8", titulo: "Autenticación y autorización" },
  { numero: "6.1", titulo: "Performance web" },
  { numero: "6.2", titulo: "Desarrollo asistido por IA" },
  { numero: "6.3", titulo: "CI/CD y DevOps" },
  { numero: "6.4", titulo: "Despliegue en producción" },
  { numero: "6.5", titulo: "WebAssembly" },
  { numero: "6.6", titulo: "Profesionalización frontend" },
];

// Campos del formato de evidencias, en orden.
export const CAMPOS = ["Requisito", "Dónde", "Cómo se comprueba", "Explicación", "Decisión propia", "Commit"] as const;
export type Campo = (typeof CAMPOS)[number];

export type Seccion = { titulo: string; campos: Partial<Record<Campo, string>> };

// Divide el Markdown en secciones «## …» y, en cada una, el texto de cada «- **Campo:**» hasta el siguiente campo.
export function leerSecciones(markdown: string): Seccion[] {
  const secciones: Seccion[] = [];
  let actual: Seccion | null = null;
  let campo: Campo | null = null;
  for (const linea of markdown.split(/\r?\n/)) {
    const titulo = /^## (.+)$/.exec(linea);
    if (titulo) {
      actual = { titulo: titulo[1].trim(), campos: {} };
      secciones.push(actual);
      campo = null;
      continue;
    }
    if (!actual) continue;
    const inicio = /^- \*\*([^*:]+):\*\*\s?(.*)$/.exec(linea);
    if (inicio) {
      const nombre = CAMPOS.find((c) => c === inicio[1].trim());
      campo = nombre ?? null;
      if (campo) actual.campos[campo] = inicio[2];
      continue;
    }
    if (campo) actual.campos[campo] = `${actual.campos[campo] ?? ""}\n${linea}`;
  }
  // Sin los saltos de línea que separan una sección de la siguiente.
  for (const seccion of secciones) {
    for (const nombre of CAMPOS) {
      const valor = seccion.campos[nombre];
      if (valor !== undefined) seccion.campos[nombre] = valor.trim();
    }
  }
  return secciones;
}

// Textos entre comillas invertidas que parecen rutas del repositorio (tienen «/» o una extensión conocida).
export function rutasCitadas(texto: string): string[] {
  const rutas: string[] = [];
  for (const [, contenido] of texto.matchAll(/`([^`\s]+)`/g)) {
    if (/^(https?:|npm|npx|node|--)/.test(contenido) || contenido.includes("*")) continue;
    // Paquetes npm (@scope/…, next/image), tipos MIME, reglas de ESLint y extensiones sueltas no son rutas.
    if (/^(@|next\/|react-hooks\/|(text|application|image)\/)/.test(contenido)) continue;
    // Código citado (llamadas, expresiones regulares), no rutas.
    if (contenido.includes("(")) continue;
    if (/^\.(d\.ts|wasm|wat|tsx?|jsx?|json|md|png)$/.test(contenido)) continue;
    // Salidas de build (no están en git): dist/, .next/.
    if (/(^|\/)(dist|\.next)(\/|$)/.test(contenido)) continue;
    const pareceRuta =
      /^[\w.@()[\]-]+(\/[\w.@()[\]-]+)+\/?$/.test(contenido) ||
      /^[\w.-]*\.(ts|tsx|js|mjs|cjs|json|md|css|yml|yaml|wat|wasm|png|npmrc)$/.test(contenido);
    if (pareceRuta) rutas.push(contenido.replace(/\/$/, ""));
  }
  return rutas;
}

// Archivos que las evidencias nombran justamente porque NO están en el repositorio (o no deben estar en git).
export const AUSENTES_A_PROPOSITO: Readonly<Record<string, string>> = {
  "pnpm-lock.yaml": "3.5: solo existe package-lock.json",
  "apps/web/package-lock.json": "4.4: un solo lockfile, en la raíz",
  "apps/web/.env.local": "4.4: archivo local, ignorado por .env* en .gitignore",
  "index-CARM5Dd5.js": "3.6: nombre de un chunk generado por npm run build",
  "tests/e2e/temporal.spec.ts": "4.6: prueba temporal que falla a propósito, borrada después",
  "../../../packages/dominio/x": "3.8: ejemplo de import relativo que reemplaza el alias",
};

// Primer símbolo citado después de una flecha: «archivo → `simbolo`».
export function primerSimbolo(texto: string): string {
  const coincidencia = /→\s*`([^`]+)`/.exec(texto);
  return coincidencia ? coincidencia[1] : "";
}

export type Revision = {
  evidencias: Evidencia[];
  // Por tema: campos vacíos o ausentes, rutas citadas que no existen, commit sin hash.
  problemas: { numero: string; titulo: string; detalle: string }[];
};

// Arma una evidencia por sección reconocida. ruta = primera ruta citada en «Dónde» que existe; simbolo = primer
// símbolo tras «→» en «Dónde»; prueba = texto de «Cómo se comprueba». Si falta algo, el campo queda vacío y
// revisarEntrega marca el tema como faltante.
export function armarEvidencias(markdown: string, existe: (ruta: string) => boolean): Revision {
  const evidencias: Evidencia[] = [];
  const problemas: Revision["problemas"] = [];
  for (const seccion of leerSecciones(markdown)) {
    // El título debe ser exactamente «número · tema»: un número que no corresponde al tema no se reconoce.
    const posicion = TEMAS.findIndex((tema) => seccion.titulo === `${tema.numero} · ${tema.titulo}`);
    if (posicion === -1) continue;
    const { numero, titulo } = TEMAS[posicion];
    const anotar = (detalle: string) => problemas.push({ numero, titulo, detalle });
    for (const campo of CAMPOS) {
      if (!(seccion.campos[campo] ?? "").trim()) anotar(`falta el campo «${campo}»`);
    }
    const commit = (seccion.campos.Commit ?? "").trim();
    if (commit && !/\b[0-9a-f]{7,40}\b/.test(commit)) anotar(`«Commit» sin hash: ${commit}`);
    const todo = Object.values(seccion.campos).join("\n");
    for (const ruta of new Set(rutasCitadas(todo))) {
      if (!existe(ruta) && !(ruta in AUSENTES_A_PROPOSITO)) anotar(`ruta citada que no existe: ${ruta}`);
    }
    const donde = seccion.campos["Dónde"] ?? "";
    evidencias.push({
      paso: posicion + 1,
      ruta: rutasCitadas(donde).find(existe) ?? "",
      simbolo: primerSimbolo(donde),
      prueba: (seccion.campos["Cómo se comprueba"] ?? "").trim(),
    });
  }
  return { evidencias, problemas };
}
