import { expect, test } from "@playwright/test";
import { shot, signIn } from "./helpers";

test("las plantillas se suman al final sin borrar lo escrito y se guardan", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/motos");
  await page.getByRole("link", { name: /A00 3DMO/ }).click();
  // El listado también tiene "Nuevo trabajo": se espera a estar en la ficha.
  await page.waitForURL(/[/]admin[/]motos[/][0-9]+$/);
  await page.getByRole("link", { name: "Nuevo trabajo" }).click();
  await page.getByLabel("Qué hay que hacer").fill("Carga de datos");
  await page.getByText("Service opción 1").click();
  await page.getByRole("button", { name: "Ingresar al taller" }).click();
  await expect(page.getByRole("heading", { name: "Carga de datos" })).toBeVisible();
  await page.waitForLoadState("networkidle");

  // La elegida al ingresar ya está en el resumen: queda bloqueada.
  const first = page.getByRole("button", { name: /Service opción 1/ });
  const wash = page.getByRole("button", { name: /Lavado completo/ });
  await expect(first).toBeDisabled();
  await expect(wash).toBeEnabled();

  // Primero los datos, después las fotos y los comentarios.
  const top = async (name: string) =>
    (await page.getByRole("heading", { name, exact: true }).boundingBox())?.y ?? 0;
  expect(await top("Datos")).toBeLessThan(await top("Fotos"));
  expect(await top("Fotos")).toBeLessThan(await top("Comentarios"));

  // Texto a mano y kilometraje sin guardar: al finalizar se guardan solos.
  const summary = page.getByLabel("Resumen");
  const km = page.getByLabel("Kilometraje");
  await summary.fill(`${await summary.inputValue()}\nPerdía aceite por el retén.`);
  await km.fill("1234");
  await page.getByRole("button", { name: "Finalizado" }).click();
  await expect(page.getByText("Visible en el historial del cliente.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Trabajo actualizado" })).toBeVisible();
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(summary).toHaveValue(/Perdía aceite por el retén[.]/);
  await expect(km).toHaveValue("1234");

  // Si falta un dato no cambia de estado, y Enter en un campo tampoco lo cambia.
  const done = page.getByRole("button", { name: "Finalizado" });
  const title = page.getByLabel("Título");
  await title.fill("");
  await page.getByRole("button", { name: "Entregado" }).click();
  await expect(page.getByText("Escribí qué hay que hacer.")).toBeVisible();
  await expect(done).toHaveAttribute("aria-pressed", "true");
  await title.fill("Carga de datos");
  await title.press("Enter");
  await expect(page.getByRole("button", { name: "Trabajo actualizado" })).toBeVisible();
  await expect(done).toHaveAttribute("aria-pressed", "true");
  await shot(page, "24-semaforo");

  // El semáforo guarda ida y vuelta.
  await page.getByRole("button", { name: "Entregado" }).click();
  await expect(page.getByRole("button", { name: "Trabajo actualizado" })).toBeVisible();
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("button", { name: "Entregado" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // La plantilla va al final, se guarda todo y el botón lo confirma.
  await wash.click();
  await expect(page.getByRole("button", { name: "Trabajo actualizado" })).toBeVisible();
  await expect(summary).toHaveValue(/Perdía aceite por el retén[.]\n\nLavado completo\n• /);
  await expect(wash).toBeDisabled();
  await expect(km).toHaveValue("1234");
  await expect(page.getByText("Trabajo guardado")).toHaveCount(0);
  await shot(page, "23-trabajo-actualizado");

  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(summary).toHaveValue(/Perdía aceite por el retén[.]\n\nLavado completo/);
  await expect(km).toHaveValue("1234");

  // Guardar a mano: blanco; tocar algo: vuelve a "Guardar datos".
  await page.getByRole("button", { name: "Guardar datos" }).click();
  await expect(page.getByRole("button", { name: "Trabajo actualizado" })).toBeVisible();
  await page.getByLabel("Es un service").click();
  await expect(page.getByRole("button", { name: "Guardar datos" })).toBeVisible();

  // Si se borra el bloque, la plantilla vuelve a estar disponible.
  await summary.fill("Solo lo escrito a mano.");
  await expect(wash).toBeEnabled();
  await expect(first).toBeEnabled();
});
