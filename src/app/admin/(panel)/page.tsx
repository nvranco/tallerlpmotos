import { type ClientRow, ClientsView } from "@/components/admin/clients-view";
import { requireViewer } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { addDays, daysBetween, formatDate, todayIso } from "@/lib/dates";
import { formatPlate } from "@/lib/plate";
import { listClients, listMotos, type MotoSummary } from "@/lib/queries";
import { whatsappUrl } from "@/lib/whatsapp";

const label = (m: MotoSummary) => `${brandName(m.brand)} ${m.model}`;
const firstName = (name: string) => name.split(" ")[0] ?? name;

function status(days: number, date: string): ClientRow["status"] {
  if (days < 0) return { text: `Vencido el ${formatDate(date)}`, tone: "late" };
  const when = days === 0 ? "hoy" : days === 1 ? "mañana" : `en ${days} días`;
  return { text: `Vence ${when} (${formatDate(date)})`, tone: days <= 14 ? "soon" : "ok" };
}

export default async function ClientsTab() {
  await requireViewer();
  const [motos, clients] = await Promise.all([listMotos(), listClients()]);
  const today = todayIso();
  const horizon = addDays(today, 30);

  const services = motos
    .flatMap((m) => (m.nextServiceDate ? [{ moto: m, date: m.nextServiceDate }] : []))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ moto, date }) => {
      const message = `Hola ${firstName(moto.client.name)}! Te escribimos de LP Motos: tu ${label(moto)} (${formatPlate(moto.plate)}) ${date < today ? "tiene el service vencido desde el" : "tiene el service el"} ${formatDate(date)}. ¿Coordinamos un turno?`;
      const row: ClientRow = {
        key: `moto-${moto.id}`,
        href: `/admin/motos/${moto.id}`,
        name: moto.client.name,
        phone: moto.client.phone,
        bikes: [{ label: label(moto), plate: moto.plate }],
        brand: moto.brand,
        photoId: moto.photoId,
        whatsapp: whatsappUrl(moto.client.phone, message),
        status: moto.inShop
          ? { text: "En el taller", tone: "ok" }
          : status(daysBetween(today, date), date),
      };
      return { date, row };
    });

  const rows: ClientRow[] = clients.map((client) => {
    // listMotos ya viene ordenado por último trabajo: la primera es la más reciente.
    const bikes = motos.filter((m) => m.clientId === client.id);
    const main = bikes[0];
    return {
      key: `client-${client.id}`,
      href: `/admin/clientes/${client.id}`,
      name: client.name,
      phone: client.phone,
      bikes: bikes.map((m) => ({ label: label(m), plate: m.plate })),
      brand: main?.brand ?? "otra",
      photoId: bikes.find((m) => m.photoId)?.photoId ?? null,
      whatsapp: whatsappUrl(client.phone),
    };
  });

  return (
    <>
      <h1 className="sr-only">Clientes</h1>
      <ClientsView
        upcoming={services.filter((s) => s.date <= horizon).map((s) => s.row)}
        later={services.filter((s) => s.date > horizon).map((s) => s.row)}
        clients={rows}
      />
    </>
  );
}
