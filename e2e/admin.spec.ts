import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { addMonths, formatDate, todayIso } from "../src/lib/dates";
import { shot, signIn, testPhoto, verify } from "./helpers";

const PLATE = "A999TST";
const EMAIL = "prueba@example.com";

test("recorrido del taller: alta, trabajo, fotos y entrega", async ({ page, browser }) => {
  await signIn(page);
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: /Próximos services/ })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Contactar a Julián Prueba por WhatsApp" }).first(),
  ).toBeVisible();
  await shot(page, "10-clientes");

  // Desde cualquier listado: nuevo trabajo, y si la moto no está se crea ahí mismo.
  await page.getByRole("link", { name: "Nuevo trabajo" }).click();
  await shot(page, "11-elegir-moto");
  await page.getByRole("link", { name: "Moto nueva" }).click();
  // El buscador de la pantalla anterior también dice "patente": se espera el cambio.
  await page.waitForURL("**/admin/motos/nueva**");
  await expect(page.getByRole("heading", { name: "Nueva moto" })).toBeVisible();
  await page.getByLabel("Patente").fill(PLATE);
  await page.getByLabel("Marca").selectOption("zanella");
  await page.getByLabel("Modelo").fill("ZB 110");
  await page.getByLabel("Nombre").fill("Cliente De Prueba");
  await page.getByLabel("Teléfono").fill("11 5555-0199");
  await page.getByLabel("Mail").fill(EMAIL);
  await page.getByLabel("Galería").setInputFiles(await testPhoto("#10307a"));
  await expect(page.getByRole("img", { name: "Foto elegida" })).toBeVisible();
  await shot(page, "12-nueva-moto");
  await page.getByRole("button", { name: "Cargar moto" }).click();
  // Al guardar sigue derecho con el trabajo de esa moto.
  await expect(page.getByText(/Zanella ZB 110/)).toBeVisible();
  await page.getByLabel("Qué hay que hacer").fill("Service de prueba");
  await page.getByLabel("Kilometraje").fill("12.500");
  await page.getByText("Service opción 1").click();
  await page.getByRole("button", { name: "Ingresar al taller" }).click();
  await expect(page.getByRole("heading", { name: "Service de prueba" })).toBeVisible();

  const photo = await sharp({
    create: { width: 1200, height: 900, channels: 3, background: "#7a1010" },
  })
    .jpeg()
    .toBuffer();
  await page
    .getByLabel("Galería")
    .setInputFiles({ name: "moto.jpg", mimeType: "image/jpeg", buffer: photo });
  await expect(page.getByRole("button", { name: /Ampliar foto 1 de 1/ })).toBeVisible();

  const star = page.getByRole("button", { name: "Usar como foto de la moto" });
  await star.click();
  await expect(star).toHaveAttribute("aria-pressed", "true");

  await page.getByLabel("Comentario para el cliente").fill("Quedó impecable.");
  await page.getByRole("button", { name: "Publicar comentario" }).click();
  await expect(page.getByText("Quedó impecable.").first()).toBeVisible();

  await page.getByRole("button", { name: "Finalizado" }).click();
  await expect(page.getByText("Visible en el historial del cliente.")).toBeVisible();
  await shot(page, "13-trabajo");

  await page.getByRole("link", { name: /Zanella ZB 110/ }).click();
  const next = formatDate(addMonths(todayIso(), 12));
  await expect(page.getByText(next, { exact: true })).toBeVisible();
  await shot(page, "14-moto");

  await page.getByRole("link", { name: "Motos", exact: true }).first().click();
  await expect(page.locator("main li").first()).toContainText("ZB 110");
  await shot(page, "15-motos");

  await page.goto("/admin/plantillas");
  await shot(page, "16-plantillas");

  // El dueño, en otro navegador sin sesión de taller.
  const owner = await browser.newPage();
  await verify(owner, PLATE, EMAIL);
  await expect(owner.getByText("Quedó impecable.")).toBeVisible();
  await expect(owner.getByRole("heading", { name: "Ingreso al taller" })).toBeVisible();
  await expect(owner.getByText("Cambio de aceite de motor")).toBeVisible();
  await expect(owner.getByRole("button", { name: /Ampliar foto de la moto/ })).toBeVisible();
  const image = owner
    .getByRole("button", { name: /Ampliar foto 1 de 1: Service de prueba/ })
    .locator("img");
  await image.scrollIntoViewIfNeeded();
  await expect
    .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0);
  await owner.waitForTimeout(800);
  await shot(owner, "17-historial-nuevo");
  await owner.close();

  // Escritorio.
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.goto("/admin");
  await shot(page, "18-clientes-escritorio");
  // En la barra superior: menú, logo al centro y secciones, sin pisarse.
  const nav = await page.getByRole("navigation", { name: "Secciones" }).locator("ul").boundingBox();
  const home = await page.getByRole("link", { name: "Taller LP" }).boundingBox();
  const menu = await page.getByRole("button", { name: "Más opciones" }).boundingBox();
  expect(home?.x ?? 0).toBeGreaterThan((menu?.x ?? 0) + (menu?.width ?? 0));
  expect(nav?.x ?? 0).toBeGreaterThan((home?.x ?? 0) + (home?.width ?? 0));
  await page.setViewportSize({ width: 800, height: 900 });
  await shot(page, "20-clientes-tablet");
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.goto("/admin/motos");
  await shot(page, "19-motos-escritorio");
  await page.getByRole("link", { name: "Trabajos", exact: true }).click();
  await expect(page.getByRole("link", { name: /Service de prueba/ })).toBeVisible();
  await shot(page, "21-trabajos-escritorio");
  await page.getByRole("link", { name: "Motos", exact: true }).click();

  // Borrado con confirmación.
  await page.getByRole("link", { name: /ZB 110/ }).click();
  await page.getByRole("link", { name: "Editar" }).click();
  await page.getByRole("button", { name: "Borrar moto" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Borrar" }).click();
  await expect(page).toHaveURL(/\/admin\/motos$/);
  await expect(page.getByText("ZB 110")).toHaveCount(0);
});
