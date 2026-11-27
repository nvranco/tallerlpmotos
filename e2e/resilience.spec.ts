import { expect, type Page, test } from "@playwright/test";
import { E2E_ENV } from "./env";

/** Frena los scripts de la página para poder escribir antes de que termine de cargar. */
async function holdScripts(page: Page) {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/[/]_next[/].*[.]js/, async (route) => {
    await gate;
    await route.continue();
  });
  return release;
}

test("la patente escrita antes de cargar no se pierde", async ({ page }) => {
  const release = await holdScripts(page);
  await page.goto("/historial", { waitUntil: "commit" });
  await page.getByLabel("Patente").pressSequentially("a001dmo");
  release();
  await expect(page.getByLabel("Patente")).toHaveValue("A00 1DMO");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page).toHaveURL(/[/]moto[/]A001DMO$/);
});

test("el alta de moto conserva lo elegido y deja corregir la patente", async ({ page }) => {
  await page.goto(`/admin/acceso/${E2E_ENV.ADMIN_TOKEN}`);
  const release = await holdScripts(page);
  await page.goto("/admin/motos/nueva", { waitUntil: "commit" });
  const brand = page.getByLabel("Marca");
  const owner = page.getByLabel("Dueño");
  await brand.selectOption("zanella");
  await owner.selectOption({ index: 1 });
  const chosen = await owner.inputValue();
  release();
  await page.waitForLoadState("networkidle");

  // Al escribir se vuelve a dibujar el formulario: lo elegido tiene que seguir.
  const plate = page.getByLabel("Patente");
  await plate.pressSequentially("a123bcd");
  await expect(plate).toHaveValue("A12 3BCD");
  await expect(brand).toHaveValue("zanella");
  await expect(owner).toHaveValue(chosen);

  // Corregir en el medio: el cursor se queda donde estaba.
  await plate.evaluate((input: HTMLInputElement) => input.setSelectionRange(2, 2));
  await plate.press("Backspace");
  await plate.press("1");
  await expect(plate).toHaveValue("A12 3BCD");
});

test("si el mapa no carga queda el enlace a Google Maps", async ({ page }) => {
  await page.route(/tiles[.]openfreemap[.]org/, (route) => route.abort());
  await page.goto("/");
  await page.getByRole("region", { name: "Ubicación" }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("link", { name: "Abrir en Google Maps" })).toBeVisible({
    timeout: 20_000,
  });
});
