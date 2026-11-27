import { expect, test } from "@playwright/test";
import { signIn, testPhoto } from "./helpers";

test("la foto de ingreso es obligatoria, queda con la estrella y abre el historial", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/admin/motos/nueva");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Patente").fill("A996TST");
  await page.getByLabel("Marca").selectOption("zanella");
  await page.getByLabel("Modelo").fill("ZB 110");
  await page.getByLabel("Nombre").fill("Cliente Con Foto");
  await page.getByRole("button", { name: "Cargar moto" }).click();
  await expect(page.getByText("Sacá o elegí una foto de la moto.")).toBeVisible();
  await expect(page).toHaveURL(/[/]admin[/]motos[/]nueva$/);

  await page.getByLabel("Galería").setInputFiles(await testPhoto());
  await expect(page.getByRole("img", { name: "Foto elegida" })).toBeVisible();
  await expect(page.getByText("Sacá o elegí una foto de la moto.")).toHaveCount(0);
  await page.getByRole("button", { name: "Cargar moto" }).click();

  await expect(page.getByRole("heading", { name: "Foto de ingreso" })).toBeVisible();
  const star = page.getByRole("button", { name: "Usar como foto de la moto" });
  await expect(star).toHaveAttribute("aria-pressed", "true");

  await page.goto("/moto/A996TST");
  await expect(page.getByRole("heading", { name: "Ingreso al taller" })).toBeVisible();
  const cover = page.getByRole("button", { name: /Ampliar foto de la moto/ }).locator("img");
  await expect
    .poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test("el cuadro de texto crece con lo que se escribe", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/plantillas");
  await page.getByRole("button", { name: "Nueva plantilla" }).click();
  const box = page.getByLabel("Qué incluye");
  const height = () => box.evaluate((el) => el.clientHeight);
  const before = await height();
  await box.fill(Array.from({ length: 20 }, (_, i) => `Tarea ${i + 1}`).join("\n"));
  await expect.poll(height).toBeGreaterThan(before * 2);
  expect(await box.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
});
