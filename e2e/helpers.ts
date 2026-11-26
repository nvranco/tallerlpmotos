import { expect, type Page } from "@playwright/test";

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

export async function verify(page: Page, plate: string, email: string) {
  await page.goto(`/moto/${plate}`);
  await page.getByLabel("Tu mail").fill(email);
  await page.getByRole("button", { name: "Ver historial" }).click();
}
