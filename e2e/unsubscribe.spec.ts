import { expect, test } from "@playwright/test";
import pg from "pg";

const query = async <T>(sql: string): Promise<T> => {
  // La misma base que levanta scripts/e2e-server.ts.
  const client = new pg.Client("postgres://postgres:postgres@127.0.0.1:54330/postgres");
  await client.connect();
  try {
    return (await client.query(sql)).rows[0] as T;
  } finally {
    await client.end();
  }
};

test("el cliente se da de baja y puede volver", async ({ page }) => {
  const read = () =>
    query<{ token: string; out: boolean }>(
      "select unsubscribe_token as token, email_opt_out as out from clients where email = 'martina@example.com'",
    );
  const { token, out } = await read();
  expect(out).toBe(false);

  await page.goto(`/baja/${token}`);
  await page.getByRole("button", { name: "Darme de baja" }).click();
  await expect(page.getByRole("heading", { name: /no vas a recibir más avisos/ })).toBeVisible();
  expect((await read()).out).toBe(true);

  await page.getByRole("button", { name: "Volver a recibirlos" }).click();
  await expect(page.getByRole("heading", { name: "¿Dejar de recibir avisos?" })).toBeVisible();
  expect((await read()).out).toBe(false);
});
