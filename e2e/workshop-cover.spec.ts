import { expect, type Page, test } from "@playwright/test";
import sharp from "sharp";
import { E2E_ENV } from "./env";

async function upload(page: Page, color: string, total: number) {
  const buffer = await sharp({
    create: { width: 800, height: 600, channels: 3, background: color },
  })
    .jpeg()
    .toBuffer();
  await page
    .getByLabel("Galería")
    .setInputFiles({ name: "foto.jpg", mimeType: "image/jpeg", buffer });
  const stars = page.getByRole("button", { name: "Usar como foto de la moto" });
  await expect(stars).toHaveCount(total);
  return stars;
}

/** Marca como portada la primera foto del trabajo que está abierto en pantalla. */
async function starFirst(page: Page) {
  const star = page.getByRole("button", { name: "Usar como foto de la moto" }).first();
  await star.click();
  await expect(star).toHaveAttribute("aria-pressed", "true");
}

test("la portada de un trabajo abierto no cambia lo que ve el cliente hasta finalizar", async ({
  page,
}) => {
  const cover = async () => {
    await page.goto("/moto/A001DMO");
    return page
      .getByRole("button", { name: /Ampliar foto de la moto/ })
      .locator("img")
      .getAttribute("src");
  };

  await page.goto(`/admin/acceso/${E2E_ENV.ADMIN_TOKEN}`);
  await page.goto("/admin/motos");
  await page.getByRole("link", { name: /A00 1DMO/ }).click();
  await page.waitForURL(/[/]admin[/]motos[/][0-9]+$/);
  const bike = page.url();
  await page.getByRole("link", { name: /Service anual/ }).click();
  await upload(page, "#7a1010", 1);
  await starFirst(page);
  // Una segunda foto más nueva: es la que aparecería si se perdiera la elegida.
  await upload(page, "#107a30", 2);
  const first = await cover();

  await page.goto(bike);
  await page.getByRole("link", { name: "Nuevo trabajo" }).click();
  await page.getByLabel("Qué hay que hacer").fill("Portada en espera");
  await page.getByRole("button", { name: "Ingresar al taller" }).click();
  await expect(page.getByRole("heading", { name: "Portada en espera" })).toBeVisible();
  const job = page.url();
  await upload(page, "#10307a", 1);
  await starFirst(page);
  expect(await cover()).toBe(first);

  await page.goto(job);
  await page.getByRole("button", { name: "Finalizado" }).click();
  await expect(page.getByText("Visible en el historial del cliente.")).toBeVisible();
  await expect.poll(cover).not.toBe(first);
});
