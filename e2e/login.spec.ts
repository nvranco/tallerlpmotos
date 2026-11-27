import { expect, test } from "@playwright/test";
import pg from "pg";
import { E2E_ENV } from "./env";
import { shot, signIn } from "./helpers";

/** Deja el contador de ingresos en cero para no trabar las pruebas que siguen. */
async function forgetAttempts() {
  const client = new pg.Client("postgres://postgres:postgres@127.0.0.1:54330/postgres");
  await client.connect();
  try {
    await client.query("delete from verify_attempts where key like 'admin%'");
  } finally {
    await client.end();
  }
}

test("se entra desde el pie de la web con la contraseña", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer.getByRole("link")).toContainText([
    "LP MOTOS",
    "Instagram",
    "Privacidad",
    "Administración",
  ]);
  await footer.getByRole("link", { name: "Administración" }).click();
  await expect(page).toHaveURL(/[/]admin[/]ingresar$/);
  await expect(page.getByRole("heading", { name: "Administración" })).toBeVisible();
  await shot(page, "26-ingresar");

  const field = page.getByLabel("Contraseña");
  const enter = page.getByRole("button", { name: "Ingresar" });
  await enter.click();
  await expect(page.getByText("Escribí la contraseña.")).toBeVisible();
  await field.fill("cualquier-cosa");
  await enter.click();
  await expect(page.getByText("La contraseña no es correcta.")).toBeVisible();
  await expect(page).toHaveURL(/[/]admin[/]ingresar$/);

  await field.fill(E2E_ENV.ADMIN_PASSWORD);
  await enter.click();
  await expect(page).toHaveURL(/[/]admin$/);

  await page.getByRole("button", { name: "Más opciones" }).click();
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await page.waitForURL(/[/]$/);
  await page.goto("/admin/motos");
  await expect(page).toHaveURL(/[/]admin[/]ingresar$/);
});

test("frena los intentos repetidos", async ({ page }) => {
  await forgetAttempts();
  await page.goto("/admin/ingresar");
  const error = page.getByRole("alert").filter({ hasText: /contraseña|intentos/ });
  for (let i = 1; i <= 9; i++) {
    await page.getByLabel("Contraseña").fill(`mal-${i}`);
    await page.getByRole("button", { name: "Ingresar" }).click();
    // Al responder, el formulario se vacía: recién ahí va el intento siguiente.
    await expect(page.getByLabel("Contraseña")).toHaveValue("");
    await expect(error).toContainText(i <= 8 ? "no es correcta" : "Demasiados intentos");
  }
  // Frenado, ni la correcta entra hasta que pase el rato.
  await page.getByLabel("Contraseña").fill(E2E_ENV.ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(error).toContainText("Demasiados intentos");

  await forgetAttempts();
  await signIn(page);
});
