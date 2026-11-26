import { expect, test } from "@playwright/test";
import { shot, verify } from "./helpers";

test("de la landing al historial, solo con el mail registrado", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "LP MOTOS" })).toBeVisible();
  await expect(page.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
    "href",
    /wa[.]me[/]5491162476073/,
  );
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await shot(page, "01-landing");
  await page.getByRole("link", { name: "Historial", exact: true }).click();
  await expect(page).toHaveURL(/[/]historial$/);
  await shot(page, "01b-patente");

  await page.getByRole("button", { name: "Ver historial" }).click();
  await expect(page.getByText("Revisá la patente")).toBeVisible();
  await page.getByLabel("Escribí la patente").fill("a001 dmo");
  await page.getByRole("button", { name: "Ver historial" }).click();
  await expect(page).toHaveURL(/\/moto\/A001DMO$/);
  await expect(page.getByText("Para que tus datos no queden públicos")).toBeVisible();
  await expect(page.getByText("Cambio de cubierta trasera")).toHaveCount(0);
  await shot(page, "02-verificacion");

  await page.getByLabel("Tu mail").fill("otra@example.com");
  await page.getByRole("button", { name: "Ver historial" }).click();
  await expect(page.getByText("Ese mail no coincide")).toBeVisible();

  await page.getByLabel("Tu mail").fill("  MARTINA@example.com ");
  await page.getByRole("button", { name: "Ver historial" }).click();
  await expect(page.getByRole("heading", { name: "Service anual" })).toBeVisible();
  await expect(page.getByText("Próximo service", { exact: true })).toBeVisible();
  await page.waitForTimeout(800);
  await shot(page, "03-historial");

  const toggle = page.getByRole("switch");
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(page.getByText("Desactivados")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("switch")).not.toBeChecked();

  // El acceso es por moto: la de otra persona sigue cerrada.
  await page.goto("/moto/A002DMO");
  await expect(page.getByLabel("Tu mail")).toBeVisible();
});

test("lo que está en el taller no se muestra todavía", async ({ page }) => {
  await verify(page, "123DMO", "carla@example.com");
  await expect(page.getByText("Todavía no hay trabajos finalizados")).toBeVisible();
});

test("limita los intentos de verificación", async ({ page }) => {
  await page.goto("/moto/A002DMO");
  const error = page.getByRole("alert").filter({ hasText: /mail|intentos/ });
  for (let i = 1; i <= 6; i++) {
    await page.getByLabel("Tu mail").fill(`intento${i}@example.com`);
    await page.getByRole("button", { name: "Ver historial" }).click();
    await expect(error).toContainText(i <= 5 ? "no coincide" : "Demasiados intentos");
  }
});

test("patente inexistente, privacidad y accesos cerrados", async ({ page, request }) => {
  await page.goto("/moto/ZZZ999");
  await expect(page.getByText("No encontramos esa patente")).toBeVisible();
  await page.goto("/privacidad");
  await expect(page.getByRole("heading", { name: "Privacidad" })).toBeVisible();
  await shot(page, "04-privacidad");

  await page.goto("/admin/motos");
  await expect(page).toHaveURL(/\/admin\/ingresar$/);
  await page.goto("/admin/acceso/token-equivocado");
  await expect(page.getByText("Ese link no es válido")).toBeVisible();
  expect((await request.get("/api/fotos/1")).status()).toBe(404);
  expect((await page.goto("/baja/no-existe"))?.status()).toBe(404);
});
