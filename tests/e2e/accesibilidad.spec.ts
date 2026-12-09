import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Auditoría de accesibilidad con axe-core sobre las rutas de NEXO, sin sesión.
// Falla con cualquier violación de las reglas WCAG 2.0 A/AA, 2.1 AA y 2.2 AA que axe sabe comprobar.
//
// Ejecución:
//   npm run dev:web                      (en otra terminal)  y  npx playwright test accesibilidad
//   NEXO_URL=https://nexo-s3.vercel.app npx playwright test accesibilidad
//
// axe solo detecta una parte de los problemas (contraste, nombres accesibles, ARIA, estructura). No sustituye
// a recorrer la app con el teclado y un lector de pantalla.
const ETIQUETAS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

// En `next dev`, Next.js añade su propio indicador de desarrollo (<nextjs-portal>). No es parte de la app ni
// existe en producción, así que no se audita.
const AJENO_A_LA_APP = "nextjs-portal";

async function auditar(page: Page, momento: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(ETIQUETAS).exclude(AJENO_A_LA_APP).analyze();
  const resumen = violations.map(
    (violacion) =>
      `${violacion.id} (${violacion.impact ?? "sin impacto"}): ${violacion.help}\n` +
      violacion.nodes.map((nodo) => `    ${nodo.target.join(" ")}`).join("\n"),
  );
  expect(resumen, `Violaciones de axe en ${momento}`).toEqual([]);
}

// Cada ruta con un texto que indica que ya terminó de cargar (incluidos los datos que se piden en el navegador).
const RUTAS: { ruta: string; listo: RegExp; titulo: string }[] = [
  { ruta: "/", listo: /Forma tu escuadrón/, titulo: "Campaña · NEXO" },
  { ruta: "/catalogo", listo: /\d+ de \d+ héroes/, titulo: "Catálogo · NEXO" },
  { ruta: "/heroes/1", listo: /Expediente 1/, titulo: "Voltaria · NEXO" },
  { ruta: "/heroes/99999", listo: /Héroe no encontrado/, titulo: "Héroe no encontrado · NEXO" },
  { ruta: "/formacion/1", listo: /Reclutar/, titulo: "Formación · Apagón en el puerto · NEXO" },
  { ruta: "/acerca", listo: /Reglas del equipo/, titulo: "Acerca · NEXO" },
  { ruta: "/ingresar", listo: /No tengo cuenta/, titulo: "Ingresar · NEXO" },
  { ruta: "/equipos", listo: /Necesitas una sesión/, titulo: "Mis equipos · NEXO" },
  { ruta: "/coordinacion", listo: /Necesitas una sesión/, titulo: "Coordinación · NEXO" },
];

test.describe("Accesibilidad (axe) sin sesión", () => {
  for (const { ruta, listo, titulo } of RUTAS) {
    test(`${ruta}: título «${titulo}» y sin violaciones`, async ({ page }) => {
      await page.goto(ruta);
      // Margen amplio: la API docente y la primera compilación de `next dev` pueden tardar varios segundos.
      await expect(page.getByText(listo).first()).toBeVisible({ timeout: 30_000 });
      await expect(page).toHaveTitle(titulo);
      await auditar(page, ruta);
    });
  }

  test("«Saltar al contenido» es lo primero con Tab, se ve con el foco y lleva al <main>", async ({ page }) => {
    await page.goto("/acerca");
    await expect(page.getByText("Reglas del equipo")).toBeVisible();
    const saltar = page.getByRole("link", { name: "Saltar al contenido" });
    await page.keyboard.press("Tab");
    await expect(saltar).toBeFocused();
    await expect(saltar).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#contenido")).toBeFocused();
  });

  test("briefing de la misión abierto en su diálogo", async ({ page }) => {
    await page.goto("/formacion/1");
    await expect(page.getByText(/Reclutar/).first()).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: "Ver briefing de la misión" }).click();
    const dialogo = page.getByRole("dialog", { name: "Briefing de la misión" });
    await expect(dialogo).toBeVisible();
    // Espera a que termine la consulta GraphQL (o su error) para auditar el contenido final.
    await expect(dialogo.getByText(/Consultando la misión/)).toHaveCount(0, { timeout: 30_000 });
    await auditar(page, "/formacion/1 con el briefing abierto");
  });

  test("formulario de acceso con errores de validación", async ({ page }) => {
    await page.goto("/ingresar");
    await page.getByRole("button", { name: /^ingresar$/i }).click();
    await expect(page.getByLabel(/alias/i)).toHaveAttribute("aria-invalid", "true");
    await auditar(page, "/ingresar con errores");
  });
});
