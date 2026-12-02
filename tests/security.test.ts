import { describe, expect, it } from "vitest";
import {
  emailFingerprint,
  isValidAdminSession,
  isValidDemoSession,
  readOwnerSession,
  safeEqual,
  signAdminSession,
  signDemoSession,
  signOwnerSession,
} from "@/lib/session";
import { withTemplates } from "@/lib/templates";

const secret = "un-secreto-de-prueba-suficientemente-largo";

describe("sesiones", () => {
  it("la del equipo muere si cambia la contraseña o el secreto", async () => {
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
  it("la de demo no es del equipo, ni al revés, y se invalida con el secreto", async () => {
    const demo = await signDemoSession(secret);
    expect(await isValidDemoSession(demo, secret)).toBe(true);
    expect(await isValidDemoSession(demo, `${secret}x`)).toBe(false);
    expect(await isValidDemoSession(undefined, secret)).toBe(false);
    expect(await isValidAdminSession(demo, "token-a", secret)).toBe(false);
    const admin = await signAdminSession("token-a", secret);
    expect(await isValidDemoSession(admin, secret)).toBe(false);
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
