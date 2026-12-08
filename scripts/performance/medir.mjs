// Medición de rendimiento de apps/web (paso 25). Uso: node scripts/performance/medir.mjs antes|despues
// Hace siempre lo mismo y en el mismo orden, para que el antes y el después sean comparables:
//   1. npm run build:web (guarda la salida) y JS de primera carga por ruta (.next/diagnostics/route-bundle-stats.json).
//   2. next analyze --output (análisis del bundle de Turbopack) y su exportación por ruta.
//   3. next start en el puerto 3000 y una visita de calentamiento a cada página.
//   4. Lighthouse 13 (preset móvil por defecto: Moto G Power emulado, 4G lenta simulada, CPU ×4) 3 veces por página.
//   5. Playwright: navegación típica con clics (sin recargar) contando peticiones a la API en navegador y servidor.
//   6. resumen.json y resumen.md con las medianas.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const fase = process.argv[2];
if (fase !== "antes" && fase !== "despues") throw new Error("Uso: node scripts/performance/medir.mjs antes|despues");

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const web = path.join(raiz, "apps/web");
const salida = path.join(raiz, "docs/mediciones", fase);
const PUERTO = 3000;
const BASE = `http://localhost:${PUERTO}`;
const PAGINAS = [
  { nombre: "inicio", ruta: "/" },
  { nombre: "catalogo", ruta: "/catalogo" },
];
const EJECUCIONES = 3;
const requerir = createRequire(path.join(raiz, "package.json"));

rmSync(salida, { recursive: true, force: true });
mkdirSync(salida, { recursive: true });

const mediana = (valores) => {
  const orden = [...valores].sort((a, b) => a - b);
  const mitad = Math.floor(orden.length / 2);
  return orden.length % 2 ? orden[mitad] : (orden[mitad - 1] + orden[mitad]) / 2;
};
const kb = (bytes) => Math.round(bytes / 102.4) / 10;

function ejecutar(comando, argumentos, opciones = {}) {
  // maxBuffer alto: la exportación de next analyze de una ruta pasa de 1 MB (el límite por defecto de spawnSync).
  const resultado = spawnSync(comando, argumentos, {
    cwd: raiz,
    encoding: "utf8",
    shell: true,
    maxBuffer: 64 * 1024 * 1024,
    ...opciones,
  });
  if (resultado.status !== 0) throw new Error(`${comando} ${argumentos.join(" ")} falló:\n${resultado.stderr}`);
  return resultado.stdout + resultado.stderr;
}

// 1. Build y JS por ruta
console.log("1/5 build:web");
writeFileSync(path.join(salida, "build-web.txt"), ejecutar("npm", ["run", "build:web"]));
const estadisticas = JSON.parse(readFileSync(path.join(web, ".next/diagnostics/route-bundle-stats.json"), "utf8"));
const jsPorRuta = estadisticas
  .map(({ route, firstLoadUncompressedJsBytes, firstLoadChunkPaths }) => {
    const gzip = firstLoadChunkPaths.reduce(
      (total, chunk) => total + gzipSync(readFileSync(path.join(web, chunk))).length,
      0,
    );
    return { ruta: route, js: firstLoadUncompressedJsBytes, jsGzip: gzip, chunks: firstLoadChunkPaths.length };
  })
  .sort((a, b) => a.ruta.localeCompare(b.ruta));
writeFileSync(path.join(salida, "js-por-ruta.json"), JSON.stringify(jsPorRuta, null, 2) + "\n");

// 2. Análisis del bundle (Turbopack). La exportación completa es el grafo de módulos de cada ruta en JSON Lines.
console.log("2/5 next analyze");
ejecutar("npx", ["next", "analyze", "--output", "--snapshot", fase], { cwd: web });
for (const { ruta } of jsPorRuta.filter(
  ({ ruta }) => ruta === "/" || ruta === "/catalogo" || ruta === "/formacion/[id]",
)) {
  const archivo = "analyze" + (ruta === "/" ? "-inicio" : ruta.replace(/[/[\]]+/g, "-").replace(/-$/, "")) + ".jsonl";
  writeFileSync(
    path.join(salida, archivo),
    ejecutar("npx", ["next", "analyze", "export", "--snapshot", fase, "--route", `"${ruta}"`], { cwd: web }),
  );
}

// 3. Servidor de producción con el contador de fetch del servidor
console.log("3/5 next start");
const registro = path.join(salida, ".registro-fetch.txt");
const servidor = spawn("npx", ["next", "start", "-p", String(PUERTO)], {
  cwd: web,
  shell: true,
  env: {
    ...process.env,
    NEXO_REGISTRO_FETCH: registro,
    NODE_OPTIONS: `--import ${pathToFileUrl(path.join(raiz, "scripts/performance/contar-fetch-servidor.mjs"))}`,
  },
});
function pathToFileUrl(archivo) {
  return "file:///" + archivo.replace(/\\/g, "/");
}
const parar = () => spawnSync("taskkill", ["/pid", String(servidor.pid), "/T", "/F"], { shell: true });

try {
  for (let intento = 0; ; intento++) {
    try {
      if ((await fetch(BASE + "/acerca")).ok) break;
    } catch {
      // todavía arrancando
    }
    if (intento > 60) throw new Error("next start no respondió en 30 s (¿puerto 3000 ocupado?)");
    await new Promise((listo) => setTimeout(listo, 500));
  }
  for (const { ruta } of PAGINAS) await (await fetch(BASE + ruta)).text(); // calentamiento

  // 4. Lighthouse
  const cli = requerir.resolve("lighthouse/cli/index.js");
  const lighthouse = {};
  for (const { nombre, ruta } of PAGINAS) {
    lighthouse[nombre] = [];
    for (let numero = 1; numero <= EJECUCIONES; numero++) {
      console.log(`4/5 lighthouse ${ruta} ${numero}/${EJECUCIONES}`);
      const base = path.join(salida, `lighthouse-${nombre}-${numero}`);
      // Sin shell: la ruta de node.exe tiene espacios («Program Files»).
      ejecutar(
        process.execPath,
        [
          cli,
          BASE + ruta,
          "--only-categories=performance",
          "--output=json",
          "--output=html",
          `--output-path=${base}`,
          "--chrome-flags=--headless=new",
          "--quiet",
        ],
        { shell: false },
      );
      const informe = JSON.parse(readFileSync(base + ".report.json", "utf8"));
      const auditoria = (id) => informe.audits[id]?.numericValue;
      const peticionesLh = informe.audits["network-requests"]?.details?.items ?? [];
      // Solo el JS que sirve la app: el antivirus de este equipo inyecta un script propio en cada página.
      const scripts = peticionesLh.filter((r) => r.resourceType === "Script" && r.url.startsWith(BASE));
      const ajenos = peticionesLh.filter((r) => r.resourceType === "Script" && !r.url.startsWith(BASE));
      const nodoLcp = (informe.audits["lcp-breakdown-insight"]?.details?.items ?? []).find(
        (item) => item.type === "node",
      );
      lighthouse[nombre].push({
        rendimiento: Math.round(informe.categories.performance.score * 100),
        lcp: auditoria("largest-contentful-paint"),
        cls: auditoria("cumulative-layout-shift"),
        tbt: auditoria("total-blocking-time"),
        fcp: auditoria("first-contentful-paint"),
        jsTransferido: scripts.reduce((total, r) => total + (r.transferSize ?? 0), 0),
        imagenes: peticionesLh
          .filter((r) => r.resourceType === "Image")
          .reduce((total, r) => total + (r.transferSize ?? 0), 0),
        elementoLcp: nodoLcp ? nodoLcp.nodeLabel || nodoLcp.selector : null,
        jsAjeno: ajenos.map((r) => `${new URL(r.url).host} (${kb(r.transferSize ?? 0)} KB)`),
        chrome: informe.environment?.hostUserAgent ?? "",
      });
    }
  }

  // 5. Navegación típica contando peticiones a la API
  console.log("5/5 navegación con Playwright");
  rmSync(registro, { force: true });
  const { chromium } = requerir("@playwright/test");
  const navegador = await chromium.launch({ channel: "chrome" });
  const pagina = await navegador.newPage();
  const delNavegador = [];
  pagina.on("request", (peticion) => {
    if (peticion.url().includes("/api/nexo/")) delNavegador.push(peticion.method() + " " + peticion.url());
  });
  const pasos = [];
  const esperarPlanificador = () => pagina.getByRole("heading", { name: "Planificador" }).waitFor({ timeout: 30_000 });
  const anotar = (paso) => pasos.push({ paso, navegador: delNavegador.length, servidor: leerRegistro().length });
  const leerRegistro = () =>
    existsSync(registro) ? readFileSync(registro, "utf8").trim().split("\n").filter(Boolean) : [];

  await pagina.goto(BASE + "/catalogo");
  await pagina.getByRole("heading", { name: "Catálogo", level: 1 }).waitFor();
  anotar("abrir /catalogo");
  await pagina.getByRole("link", { name: "Campaña" }).click();
  await pagina.getByRole("heading", { name: "Misiones" }).waitFor();
  anotar("→ / (clic en Campaña)");
  await pagina.locator('main a[href="/formacion/1"]').first().click();
  await esperarPlanificador();
  anotar("→ /formacion/1");
  await pagina.goBack();
  await pagina.getByRole("heading", { name: "Misiones" }).waitFor();
  anotar("← volver a /");
  await pagina.locator('main a[href="/formacion/2"]').first().click();
  await esperarPlanificador();
  anotar("→ /formacion/2");
  await pagina.goBack();
  await pagina.getByRole("heading", { name: "Misiones" }).waitFor();
  anotar("← volver a /");
  await pagina.getByRole("link", { name: "Catálogo" }).click();
  await pagina.getByRole("heading", { name: "Catálogo", level: 1 }).waitFor();
  await pagina.waitForTimeout(1000); // por si queda alguna petición en vuelo
  anotar("→ /catalogo");
  await navegador.close();

  const delServidor = leerRegistro();
  const tipo = (linea) =>
    linea.includes("/graphql")
      ? "graphql"
      : linea.includes("/heroes")
        ? "heroes"
        : linea.includes("/catalogo")
          ? "catalogo"
          : linea.includes("/equipos") || linea.includes("/asignaciones")
            ? "equipos/asignaciones"
            : "otra";
  const contar = (lineas) =>
    lineas.reduce((cuenta, linea) => ({ ...cuenta, [tipo(linea)]: (cuenta[tipo(linea)] ?? 0) + 1 }), {});
  const peticiones = {
    navegador: { total: delNavegador.length, porTipo: contar(delNavegador), lista: delNavegador },
    servidor: { total: delServidor.length, porTipo: contar(delServidor), lista: delServidor },
    pasos,
  };
  writeFileSync(path.join(salida, "peticiones.json"), JSON.stringify(peticiones, null, 2) + "\n");

  // 6. Resumen
  const medianas = Object.fromEntries(
    Object.entries(lighthouse).map(([nombre, ejecuciones]) => [
      nombre,
      Object.fromEntries(
        ["rendimiento", "lcp", "cls", "tbt", "fcp", "jsTransferido", "imagenes"].map((clave) => [
          clave,
          mediana(ejecuciones.map((e) => e[clave])),
        ]),
      ),
    ]),
  );
  const resumen = {
    fase,
    fecha: new Date().toISOString(),
    lighthouse,
    medianas,
    jsPorRuta,
    peticiones: {
      ...peticiones,
      navegador: { ...peticiones.navegador, lista: undefined },
      servidor: { ...peticiones.servidor, lista: undefined },
    },
  };
  writeFileSync(path.join(salida, "resumen.json"), JSON.stringify(resumen, null, 2) + "\n");

  const lineas = [
    `# Medición ${fase} (${resumen.fecha.slice(0, 10)})`,
    "",
    `Lighthouse ${requerir("lighthouse/package.json").version}, preset móvil, ${EJECUCIONES} ejecuciones por página. ${lighthouse.inicio[0].chrome}`,
    "",
    "| Página | Ejecución | Rendimiento | LCP (ms) | CLS | TBT (ms) | FCP (ms) | JS propio (KB) | Imágenes (KB) | Elemento LCP |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
    ...Object.entries(lighthouse).flatMap(([nombre, ejecuciones]) => [
      ...ejecuciones.map(
        (e, i) =>
          `| ${nombre} | ${i + 1} | ${e.rendimiento} | ${Math.round(e.lcp)} | ${e.cls.toFixed(3)} | ${Math.round(e.tbt)} | ${Math.round(e.fcp)} | ${kb(e.jsTransferido)} | ${kb(e.imagenes)} | ${e.elementoLcp ?? ""} |`,
      ),
      `| **${nombre}** | **mediana** | **${medianas[nombre].rendimiento}** | **${Math.round(medianas[nombre].lcp)}** | **${medianas[nombre].cls.toFixed(3)}** | **${Math.round(medianas[nombre].tbt)}** | **${Math.round(medianas[nombre].fcp)}** | **${kb(medianas[nombre].jsTransferido)}** | **${kb(medianas[nombre].imagenes)}** | |`,
    ]),
    "",
    `JS ajeno a la app inyectado en la página (no se cuenta arriba): ${
      [...new Set(Object.values(lighthouse).flatMap((ejecuciones) => ejecuciones.flatMap((e) => e.jsAjeno)))].join(
        ", ",
      ) || "ninguno"
    }.`,
    "",
    "## JS de primera carga por ruta (salida de build:web)",
    "",
    "| Ruta | JS sin comprimir (KB) | JS gzip (KB) | Chunks |",
    "| --- | ---: | ---: | ---: |",
    ...jsPorRuta.map((r) => `| ${r.ruta} | ${kb(r.js)} | ${kb(r.jsGzip)} | ${r.chunks} |`),
    "",
    "## Peticiones a la API en la navegación típica",
    "",
    "/catalogo → / → /formacion/1 → volver → /formacion/2 → volver → /catalogo (clics, sin recargar la página).",
    "",
    `- Navegador: ${peticiones.navegador.total} ${JSON.stringify(peticiones.navegador.porTipo)}`,
    `- Servidor (SSR): ${peticiones.servidor.total} ${JSON.stringify(peticiones.servidor.porTipo)}`,
    "",
    "| Paso | Navegador (acumulado) | Servidor (acumulado) |",
    "| --- | ---: | ---: |",
    ...pasos.map((p) => `| ${p.paso} | ${p.navegador} | ${p.servidor} |`),
    "",
  ];
  writeFileSync(path.join(salida, "resumen.md"), lineas.join("\n"));
  console.log(lineas.join("\n"));
} finally {
  parar();
  rmSync(registro, { force: true });
}
