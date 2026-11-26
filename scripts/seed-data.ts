/** Qué incluye cada service del taller. */
const OPTION_1 = [
  "Cambio de aceite de motor",
  "Cambio de filtro de aceite o limpieza de tamiz",
  "Cambio y/o limpieza de filtro de aire y bujías",
  "Cambio de filtro de combustible si lo requiere",
  "Cambio de pastillas de freno o regulación de cintas",
  "Lubricación de partes móviles",
  "Control de luces, frenos y neumáticos",
  "Control de líquido refrigerante si lleva",
  "Ajuste y lubricación de transmisión",
];

export const TEMPLATES = [
  { name: "Service opción 1", isService: true, checklist: OPTION_1 },
  {
    name: "Service opción 2 (completo)",
    isService: true,
    checklist: [
      "Servicio completo según manual y kilometraje",
      "Todo lo incluido en la opción 1",
      "Control de luz de válvulas y puesta a punto",
      "Control del sistema de carga y de rodaje",
      "Reajuste completo de tornillería",
      "Cambio de líquido de frenos de las líneas",
      "Cambio de líquido refrigerante si lo requiere",
    ],
  },
  {
    name: "Lavado completo",
    isService: false,
    checklist: ["Lavado con shampoo, cera y silicona"],
  },
];

interface DemoJob {
  title: string;
  status: "en_taller" | "finalizado" | "entregado";
  daysAgo: number;
  km: number;
  isService?: boolean;
  nextServiceKm?: number;
  publicSummary?: string;
  notes: string[];
}

const demo = (
  [name, phone, email]: [string, string, string],
  moto: { plate: string; brand: string; model: string; year: number; color: string },
  jobs: DemoJob[],
) => ({ client: { name, phone, email }, moto, jobs });

/** Dominio example.com: nunca llega correo a una persona real. */
export const DEMO_BIKES = [
  demo(
    ["Martina Ejemplo", "11 5555-0101", "martina@example.com"],
    { plate: "A001DMO", brand: "yamaha", model: "FZ 16", year: 2019, color: "Negro" },
    [
      {
        title: "Cambio de cubierta trasera",
        status: "entregado",
        daysAgo: 410,
        km: 4200,
        publicSummary: "Se reemplazó la cubierta trasera y se balanceó la rueda.",
        notes: ["La anterior estaba al límite. Ojo con la presión: revisala cada quince días."],
      },
      {
        title: "Service anual",
        status: "entregado",
        daysAgo: 6,
        km: 8450,
        isService: true,
        nextServiceKm: 12000,
        publicSummary: "Service opción 1 y revisión del sistema eléctrico.",
        notes: [
          "Había un falso contacto en la luz trasera, quedó resuelto.",
          "Próximo service a los 12.000 km o un año, lo que primero suceda.",
        ],
      },
    ],
  ),
  demo(
    ["Julián Prueba", "11 5555-0102", "julian@example.com"],
    { plate: "A002DMO", brand: "honda", model: "CG 150 Titan", year: 2021, color: "Rojo" },
    [
      {
        title: "Service anual",
        status: "entregado",
        daysAgo: 354,
        km: 11200,
        isService: true,
        nextServiceKm: 14000,
        notes: ["Todo en orden. Cadena ajustada y lubricada."],
      },
    ],
  ),
  demo(
    ["Carla Demo", "11 5555-0103", "carla@example.com"],
    { plate: "123DMO", brand: "motomel", model: "Skua 200", year: 2015, color: "Azul" },
    [
      {
        title: "Falla de arranque",
        status: "en_taller",
        daysAgo: 1,
        km: 28650,
        notes: [],
      },
    ],
  ),
  demo(
    ["Pedro Muestra", "11 5555-0104", "pedro@example.com"],
    { plate: "A003DMO", brand: "bajaj", model: "Rouser NS 200", year: 2022, color: "Gris" },
    [
      {
        title: "Service completo",
        status: "finalizado",
        daysAgo: 3,
        km: 15020,
        isService: true,
        nextServiceKm: 20000,
        notes: ["Quedó lista para retirar."],
      },
    ],
  ),
];
