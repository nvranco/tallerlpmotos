import { expect, test } from "@playwright/test";
import { E2E_ENV } from "./env";
import { shot } from "./helpers";

test("la demo muestra el panel y no deja cambiar nada", async ({ page }) => {
  // Sin entrar, el panel pide la contraseña.
  await page.goto("/admin/motos");
  await expect(page).toHaveURL(/[/]admin[/]ingresar$/);

  await page.goto("/demo");
  await expect(page).toHaveURL(/[/]admin$/);
  await expect(page.getByText("Demo · solo lectura")).toBeVisible();
  await shot(page, "30-demo");

  // Se puede recorrer todo, incluido el PDF del historial...
  await page.goto("/admin/motos");
  await page.getByRole("link", { name: /FZ 16/ }).click();
  await expect(page.getByRole("heading", { name: "FZ 16" })).toBeVisible();
  const pdf = await page.request.get("/api/historial/A001DMO");
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toBe("application/pdf");

  // ...pero cualquier cambio cae en el aviso y no se guarda.
  await page.getByRole("link", { name: "Editar" }).click();
  await page.getByLabel("Modelo").fill("Cambiado en la demo");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page).toHaveURL(/[/]admin[/]solo-lectura$/);
  await expect(page.getByRole("heading", { name: "Solo lectura" })).toBeVisible();
  await shot(page, "31-solo-lectura");

  await page.goto("/admin/motos");
  await expect(page.getByRole("link", { name: /FZ 16/ })).toBeVisible();
  await expect(page.getByText("Cambiado en la demo")).toHaveCount(0);

  await page.getByRole("button", { name: "Más opciones" }).click();
  await page.getByRole("button", { name: "Salir de la demo" }).click();
  await page.waitForURL(/[/]$/);
  await page.goto("/admin/motos");
  await expect(page).toHaveURL(/[/]admin[/]ingresar$/);
});

test("con la contraseña el equipo sigue pudiendo todo, aunque haya pasado por la demo", async ({
  page,
}) => {
  await page.goto("/demo");
  await page.goto("/admin/ingresar");
  await page.getByLabel("Contraseña").fill(E2E_ENV.ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await page.waitForURL(/[/]admin$/);
  await expect(page.getByText("Demo · solo lectura")).toHaveCount(0);

  await page.goto("/admin/motos");
  await page.getByRole("link", { name: /FZ 16/ }).click();
  await page.getByRole("link", { name: "Editar" }).click();
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page).toHaveURL(/[/]admin[/]motos[/]\d+$/);

  await page.getByRole("button", { name: "Más opciones" }).click();
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await page.waitForURL(/[/]$/);
});
