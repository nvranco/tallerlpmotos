import { describe, expect, it } from "vitest";
import {
  emailFingerprint,
  isValidAdminSession,
  readOwnerSession,
  safeEqual,
  signAdminSession,
  signOwnerSession,
} from "@/lib/session";
import { withTemplates } from "@/lib/templates";

const secret = "un-secreto-de-prueba-suficientemente-largo";

describe("sesiones", () => {
  it("la del equipo muere si se rota el token o cambia el secreto", async () => {
    const cookie = await signAdminSession("token-a", secret);
    expect(await isValidAdminSession(cookie, "token-a", secret)).toBe(true);
    expect(await isValidAdminSession(cookie, "token-b", secret)).toBe(false);
    expect(await isValidAdminSession(cookie, "token-a", `${secret}x`)).toBe(false);
    expect(await isValidAdminSession(undefined, "token-a", secret)).toBe(false);
  });
  it("la de dueño no sirve como sesión de equipo", async () => {
    const cookie = await signOwnerSession({ "1": emailFingerprint("A@x.com ") }, secret);
    expect(await isValidAdminSession(cookie, "token-a", secret)).toBe(false);
    expect((await readOwnerSession(cookie, secret))["1"]).toBe(emailFingerprint("a@x.com"));
    expect(await readOwnerSession(`${cookie}x`, secret)).toEqual({});
  });
  it("compara textos", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });
});

describe("plantillas", () => {
  const template = { name: "Lavado", checklist: ["Shampoo", "Cera"] };
  it("suma las tareas al resumen sin pisarlo", () => {
    expect(withTemplates("Cambio de luz.", [template])).toBe(
      "Cambio de luz.\n\nLavado\n• Shampoo\n• Cera",
    );
    expect(withTemplates(null, [])).toBeNull();
  });
});
