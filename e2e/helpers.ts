import { expect, type Page } from "@playwright/test";
import sharp from "sharp";
import { E2E_ENV } from "./env";

/** Nada debe desbordar a lo ancho en el celular. */
export async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, `desborde horizontal en ${page.url()}`).toBeLessThanOrEqual(0);
}

export async function shot(page: Page, name: string) {
  await expectNoOverflow(page);
  await page.screenshot({ path: `test-results-shots/${name}.png`, fullPage: true });
}

/** Entra al panel con la contraseña de pruebas. */
export async function signIn(page: Page) {
  await page.goto("/admin/ingresar");
  await page.getByLabel("Contraseña").fill(E2E_ENV.ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await page.waitForURL(/[/]admin$/);
}

export async function verify(page: Page, plate: string, email: string) {
  await page.goto(`/moto/${plate}`);
  await page.getByLabel("Tu mail").fill(email);
  await page.getByRole("button", { name: "Mi moto" }).click();
}

/** Una foto lisa de prueba, para los campos de archivo. */
export async function testPhoto(color = "#7a1010") {
  const buffer = await sharp({
    create: { width: 800, height: 600, channels: 3, background: color },
  })
    .jpeg()
    .toBuffer();
  return { name: "foto.jpg", mimeType: "image/jpeg", buffer };
}
