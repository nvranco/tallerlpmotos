# LP Motos

Sistema del taller de Luciano Paván: web pública con historial por patente y panel del equipo.

- **Público**: landing, historial (patente + mail registrado), privacidad, baja de avisos.
- **Taller** (`/admin`): clientes, motos, trabajos con fotos y comentarios, plantillas de service.
- **Mails**: bienvenida y recordatorios de service (14 días antes y el día del vencimiento).
- **PWA** instalable.

Stack: Next.js 16, React 19, TypeScript, Tailwind 4, Drizzle + Postgres, Resend + React Email.

## Correr en local

```bash
pnpm install
pnpm db:local          # base embebida; dejar abierta en una terminal
pnpm db:migrate
pnpm db:seed           # datos ficticios de demo
pnpm dev               # http://localhost:3000
```

Al panel se entra por `/admin` (o "Administración" al pie de la web) con la contraseña de
`ADMIN_PASSWORD`. La de desarrollo está anotada en `.env.example`.
Las patentes y mails de prueba están en `scripts/seed-data.ts`.

## Comandos

| Comando                                      | Qué hace                                         |
| -------------------------------------------- | ------------------------------------------------ |
| `pnpm typecheck` / `pnpm lint` / `pnpm test` | Chequeos                                         |
| `pnpm test:e2e`                              | Build + recorrido completo en Edge (base aparte) |
| `pnpm cron:reminders --dry-run`              | Lista los recordatorios de hoy sin enviar        |
| `pnpm email:dev`                             | Vista previa de los mails en el puerto 3001      |
| `pnpm db:generate`                           | Nueva migración después de cambiar el esquema    |
| `pnpm assets:logo` / `pnpm assets:brands`    | Regenera logo e íconos de marcas                 |

## Producción (Railway)

Cada push a `main` despliega. Dos servicios del mismo repo:

- **web**: antes de cada deploy corre `pnpm db:migrate`; arranca con `pnpm start`.
- **recordatorios**: `pnpm cron:reminders`, todos los días a las 12:00 UTC (9 h en Argentina).

Las variables están descritas en `.env.example`. La contraseña del panel (`ADMIN_PASSWORD`)
se carga y se cambia en Railway, en las variables del servicio web: al cambiarla se cierran
todas las sesiones. El secreto de las sesiones (`SESSION_SECRET`) se genera con:

```bash
pnpm railway:secrets
```

`RESEND_API_KEY` se pega a mano en las variables del servicio **web**.

Para que los mails lleguen a clientes reales hace falta un dominio verificado en Resend y
poner ese remitente en `EMAIL_FROM`.

## Créditos de marca

Los logos de fabricantes (Simple Icons, Wikimedia Commons y sitios oficiales, en
`assets/brands-raw/`) son marcas de sus dueños y se usan solo para identificar cada moto.
Tipografía Questrial (SIL OFL).
