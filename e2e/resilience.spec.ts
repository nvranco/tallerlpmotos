import { expect, type Page, test } from "@playwright/test";
import { signIn, testPhoto } from "./helpers";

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
  await signIn(page);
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

test("si faltan datos se explica en rojo y se sube hasta el campo", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/motos/nueva");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Marca").selectOption("zanella");
  await page.getByLabel("Modelo").fill("ZB 110");
  await page.getByRole("button", { name: "Cargar moto" }).click();

  const plate = page.locator('input[name="plate"]');
  await expect(page.getByText("Escribí la patente.")).toBeVisible();
  await expect(page.getByText("Escribí el nombre.")).toBeAttached();
  await expect(plate).toHaveAttribute("aria-invalid", "true");
  await expect(plate).toBeFocused();
  await expect(plate).toBeInViewport();
  await expect(page).toHaveURL(/[/]admin[/]motos[/]nueva$/);
  await page.screenshot({ path: "test-results-shots/22-faltan-datos.png" });

  // La marca se va apenas se completa.
  await plate.fill("a998tst");
  await expect(page.getByText("Escribí la patente.")).toHaveCount(0);
  await expect(plate).not.toHaveAttribute("aria-invalid", "true");

  // Los errores del servidor usan el mismo formato, y la foto elegida no se pierde.
  await plate.fill("A00 1DMO");
  await page.getByLabel("Nombre").fill("Cliente De Prueba");
  await page.getByLabel("Galería").setInputFiles(await testPhoto());
  await expect(page.getByRole("img", { name: "Foto elegida" })).toBeVisible();
  await page.getByRole("button", { name: "Cargar moto" }).click();
  await expect(page.getByText("Ya existe")).toBeVisible();
  await expect(plate).toBeFocused();
  await expect(page.getByRole("img", { name: "Foto elegida" })).toBeVisible();
  await expect(page.getByText("Sacá o elegí una foto")).toHaveCount(0);
});
