import { describe, expect, it } from "vitest";
import { addDays, addMonths, isIsoDate, todayIso } from "@/lib/dates";
import { mapView, project } from "@/lib/map";
import {
  caretAfterFormat,
  formatPlate,
  formatSearchQuery,
  isValidPlate,
  normalizePlate,
  plateMask,
} from "@/lib/plate";
import { aboutNextService, summaryBlocks } from "@/lib/report";
import { matches } from "@/lib/search";
import { dueReminder, resolveNextService } from "@/lib/service-logic";
import { SHOP } from "@/lib/shop";
import { toWhatsappNumber } from "@/lib/whatsapp";

describe("patentes", () => {
  it("normaliza y valida los formatos de moto", () => {
    expect(normalizePlate(" a123-bcd ")).toBe("A123BCD");
    expect(isValidPlate("123 abc")).toBe(true);
    expect(isValidPlate("A123BCD")).toBe(true);
    expect(isValidPlate("ABCDEFG")).toBe(false);
    expect(isValidPlate("12")).toBe(false);
  });
  it("acepta la patente especial de la demo de Turno Noche", () => {
    expect(isValidPlate("sla tvtn")).toBe(true);
    expect(normalizePlate("SLA TVTN")).toBe("SLATVTN");
    expect(formatPlate("slatvtn")).toBe("SLA TVTN");
    expect(isValidPlate("SLA TVTM")).toBe(false);
  });
  it("las separa para leerlas", () => {
    expect(formatPlate("a123bcd")).toBe("A12 3BCD");
    expect(formatPlate("123abc")).toBe("123 ABC");
  });
  it("las formatea mientras se tipea y descarta símbolos", () => {
    expect(formatPlate("a1")).toBe("A1");
    expect(formatPlate("a-12.3")).toBe("A12 3");
    expect(formatPlate("a12 3bcd!")).toBe("A12 3BCD");
  });
  it("deja el cursor donde estaba al reformatear", () => {
    // Se borró el "1" de "A12 3BCD": el cursor queda después de la "A".
    expect(caretAfterFormat("A2 3BCD", 1, "A23 BCD")).toBe(1);
    // Al reponerlo queda después del "1", y el espacio no cuenta.
    expect(caretAfterFormat("A123 BCD", 2, "A12 3BCD")).toBe(2);
    expect(caretAfterFormat("a123b", 5, "A12 3B")).toBe(6);
  });
  it("en el buscador solo transforma lo que parece patente", () => {
    expect(formatSearchQuery("a123b")).toBe("A12 3B");
    expect(formatSearchQuery("123ab")).toBe("123 AB");
    expect(formatSearchQuery("julián pérez")).toBe("julián pérez");
    expect(formatSearchQuery("11 5555")).toBe("11 5555");
    expect(matches(formatSearchQuery("a123bcd"), ["A123BCD"])).toBe(true);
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

describe("máscara de la patente", () => {
  const view = (input: string) => {
    const { cells, caret } = plateMask(input);
    return [cells.map((c) => c.char).join(""), cells.filter((c) => c.typed).length, caret];
  };
  it("arranca a la izquierda y reemplaza el ejemplo letra por letra", () => {
    expect(view("")).toEqual(["A12 3BCD", 0, 0]);
    expect(view("b4")).toEqual(["B42 3BCD", 2, 2]);
  });
  it("salta el espacio y desaparece al completarse", () => {
    expect(view("b45")).toEqual(["B45 3BCD", 3, 4]);
    expect(view("b456xyz")).toEqual(["B45 6XYZ", 8, null]);
  });
  it("cambia el ejemplo si empieza con número", () => {
    expect(view("9")).toEqual(["923 ABC", 1, 1]);
    expect(view("987qrs")).toEqual(["987 QRS", 7, null]);
  });
});

describe("encuadre del mapa", () => {
  it.each([343, 992])("a %i px entran el pin a la izquierda y el cruce a la derecha", (width) => {
    const view = mapView(width);
    const cross = project(SHOP.landmark.location, view.zoom);
    const center = project(view.center, view.zoom);
    expect(view.pin.x).toBeLessThan(0);
    expect(view.pin.x).toBeGreaterThan(-width / 2 + 24);
    // Queda margen a la derecha del cruce para leer "Av. San Martín".
    expect(cross.x - center.x).toBeGreaterThan(view.pin.x);
    expect(cross.x - center.x).toBeLessThan(width / 2 - 50);
  });
});

describe("PDF del historial", () => {
  it("deja afuera los comentarios sobre el próximo service", () => {
    expect(aboutNextService("Próximo servicio a los 9000 km o un año.")).toBe(true);
    expect(aboutNextService("proxima service en marzo")).toBe(true);
    expect(aboutNextService("Las pastillas estaban al límite, las cambiamos.")).toBe(false);
  });
  it("separa párrafos de listas de tareas", () => {
    expect(summaryBlocks("Aceite.\n\nOpción 1\n• Uno\n• Dos\nExtra")).toEqual([
      { tasks: false, lines: ["Aceite.", "Opción 1"] },
      { tasks: true, lines: ["• Uno", "• Dos"] },
      { tasks: false, lines: ["Extra"] },
    ]);
  });
});
