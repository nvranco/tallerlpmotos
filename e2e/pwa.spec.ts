import { expect, test } from "@playwright/test";

test("es instalable y muestra la pantalla sin conexión", async ({ page, context, request }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/site.webmanifest");
  const manifest = await (await request.get("/site.webmanifest")).json();
  expect(manifest.name).toBe("LP Motos");
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);

  await page.goto("/admin/ingresar");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/admin.webmanifest");

  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.goto("/privacidad");
  await expect(page.getByRole("heading", { name: "SIN CONEXIÓN" })).toBeVisible();

  // Nunca se guardan páginas ni datos privados.
  const cached = await page.evaluate(async () => {
    const urls: string[] = [];
    for (const key of await caches.keys()) {
      for (const req of await (await caches.open(key)).keys()) urls.push(new URL(req.url).pathname);
    }
    return urls;
  });
  expect(cached.filter((path) => /^\/(admin|moto|api|baja)/.test(path))).toEqual([]);
  await context.setOffline(false);
});
