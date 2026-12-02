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
  await page.getByRole("link", { name: "Mi moto", exact: true }).click();
  await expect(page).toHaveURL(/[/]historial$/);
  await shot(page, "01b-patente");

  await expect(page.getByRole("img", { name: "Paso 1 de 2" })).toBeVisible();
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByText("Revisá la patente")).toBeVisible();
  await page.getByLabel("Patente").fill("a001 dmo");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page).toHaveURL(/\/moto\/A001DMO$/);
  await expect(page.getByRole("heading", { name: "¿Cuál es tu mail?" })).toBeVisible();
  await expect(page.getByText("para proteger los datos de tu moto")).toBeVisible();
  await expect(page.getByRole("img", { name: "Paso 2 de 2" })).toBeVisible();
  await expect(page.getByText("Cambio de cubierta trasera")).toHaveCount(0);
  await shot(page, "02-verificacion");

  await page.getByLabel("Tu mail").fill("otra@example.com");
  await page.getByRole("button", { name: "Mi moto" }).click();
  await expect(page.getByText("Ese mail no coincide")).toBeVisible();

  await page.getByLabel("Tu mail").fill("  MARTINA@example.com ");
  await page.getByRole("button", { name: "Mi moto" }).click();
  await expect(page.getByRole("heading", { name: "Service anual" })).toBeVisible();
  await page.waitForTimeout(800);
  await shot(page, "03-historial");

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
    await page.getByRole("button", { name: "Mi moto" }).click();
    await expect(error).toContainText(i <= 5 ? "no coincide" : "Demasiados intentos");
  }
});

test("lo que no tiene forma de patente se avisa y no se busca", async ({ page }) => {
  for (const url of ["/moto/%3Cb%3Ehola%3C%2Fb%3E", "/moto/hola", "/moto/A123BCDXYZ"]) {
    await page.goto(url);
    await expect(page.getByText("Eso no parece una patente")).toBeVisible();
    await expect(page).toHaveURL(url);
  }
  // Con espacios y minúsculas sigue siendo una patente: se ordena y se busca.
  await page.goto("/moto/zzz%20999");
  await expect(page).toHaveURL(/\/moto\/ZZZ999$/);
  await expect(page.getByText("No encontramos esa patente")).toBeVisible();
});

test("patente inexistente, privacidad y accesos cerrados", async ({ page, request }) => {
  await page.goto("/moto/ZZZ999");
  await expect(page.getByText("No encontramos esa patente")).toBeVisible();
  await page.goto("/privacidad");
  await expect(page.getByRole("heading", { name: "Privacidad" })).toBeVisible();
  await shot(page, "04-privacidad");

  await page.goto("/admin/motos");
  await expect(page).toHaveURL(/\/admin\/ingresar$/);
  // El link con token ya no existe: lleva a la pantalla de contraseña.
  await page.goto("/admin/acceso/token-viejo");
  await expect(page).toHaveURL(/[/]admin[/]ingresar$/);
  expect((await request.get("/api/fotos/1")).status()).toBe(404);
  expect((await page.goto("/baja/no-existe"))?.status()).toBe(404);
});
