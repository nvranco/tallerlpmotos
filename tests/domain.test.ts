import { describe, expect, it } from "vitest";
import { addDays, addMonths, isIsoDate, todayIso } from "@/lib/dates";
import { formatPlate, isValidPlate, normalizePlate } from "@/lib/plate";
import { matches } from "@/lib/search";
import { dueReminder, resolveNextService } from "@/lib/service-logic";
import { toWhatsappNumber } from "@/lib/whatsapp";

describe("patentes", () => {
  it("normaliza y valida los formatos de moto", () => {
    expect(normalizePlate(" a123-bcd ")).toBe("A123BCD");
    expect(isValidPlate("123 abc")).toBe(true);
    expect(isValidPlate("A123BCD")).toBe(true);
    expect(isValidPlate("ABCDEFG")).toBe(false);
    expect(isValidPlate("12")).toBe(false);
  });
  it("las separa para leerlas", () => {
    expect(formatPlate("a123bcd")).toBe("A123 BCD");
    expect(formatPlate("123abc")).toBe("123 ABC");
  });
});

describe("fechas", () => {
  it("suma meses sin desbordar", () => {
    expect(addMonths("2026-11-26", 12)).toBe("2027-11-26");
    expect(addMonths("2028-02-29", 12)).toBe("2029-02-28");
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
  });
  it("usa la hora de Argentina", () => {
    expect(todayIso(new Date("2026-11-27T02:00:00Z"))).toBe("2026-11-26");
  });
  it("rechaza fechas imposibles", () => {
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("próximo service", () => {
  const resolve = (finishedServiceDates: string[], current: string | null, reverted = false) =>
    resolveNextService({ finishedServiceDates, current, reverted });

  it("es un año después del último service", () => {
    expect(resolve(["2026-03-01", "2025-01-10"], null)).toBe("2027-03-01");
  });
  it("se corre si la moto vuelve antes", () => {
    expect(resolve(["2026-03-01", "2026-09-15"], "2027-03-01")).toBe("2027-09-15");
  });
  it("respeta la fecha manual y la limpia al revertir el único service", () => {
    expect(resolve([], "2027-01-01")).toBe("2027-01-01");
    expect(resolve([], "2027-01-01", true)).toBeNull();
  });
  it("avisa 14 días antes, el día y con unos días de gracia", () => {
    expect(dueReminder("2026-11-11", "2026-11-26")).toBeNull();
    expect(dueReminder("2026-11-12", "2026-11-26")).toBe("recordatorio_14d");
    expect(dueReminder("2026-11-26", "2026-11-26")).toBe("recordatorio_dia");
    expect(dueReminder("2026-12-03", "2026-11-26")).toBe("recordatorio_dia");
    expect(dueReminder("2026-12-04", "2026-11-26")).toBeNull();
  });
});

describe("WhatsApp y búsqueda", () => {
  it.each([
    ["11 6247-6073", "5491162476073"],
    ["+54 9 11 6247 6073", "5491162476073"],
    ["011 15 6247-6073", "5491162476073"],
    ["15 6247 6073", "5491162476073"],
    ["02202 15 123456", "5492202123456"],
  ])("%s", (input, expected) => expect(toWhatsappNumber(input)).toBe(expected));
  it("descarta números incompletos", () => {
    expect(toWhatsappNumber("4755")).toBeNull();
    expect(toWhatsappNumber(null)).toBeNull();
  });
  it("busca sin acentos y con patentes separadas", () => {
    expect(matches("julian", ["Julián Pérez"])).toBe(true);
    expect(matches("a123 bcd", ["A123BCD"])).toBe(true);
    expect(matches("zanella", ["Honda"])).toBe(false);
  });
});
