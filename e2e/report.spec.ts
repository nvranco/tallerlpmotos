import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { shot, verify } from "./helpers";

test("el dueño baja su historial en PDF y nadie más", async ({ page, request }) => {
  expect((await request.get("/api/historial/A001DMO")).status()).toBe(404);

  await verify(page, "A001DMO", "martina@example.com");
  const button = page.getByRole("link", { name: "Descargar PDF" });
  await expect(button).toBeVisible();
  await shot(page, "25-descargar");

  const download = page.waitForEvent("download");
  await button.click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("historial-A001DMO.pdf");
  const bytes = await readFile(await file.path());
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
  expect(bytes.length).toBeGreaterThan(5000);

  // El permiso es por moto: la de otra persona sigue cerrada.
  expect((await page.request.get("/api/historial/A002DMO")).status()).toBe(404);
});
