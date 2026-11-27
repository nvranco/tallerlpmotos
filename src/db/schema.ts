import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const jobStatus = pgEnum("job_status", ["en_taller", "finalizado", "entregado"]);
export const emailKind = pgEnum("email_kind", [
  "bienvenida",
  "recordatorio_14d",
  "recordatorio_dia",
]);

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  emailOptOut: boolean("email_opt_out").notNull().default(false),
  unsubscribeToken: text("unsubscribe_token").notNull().unique(),
  notes: text("notes"),
  createdAt: createdAt(),
});

export const motorcycles = pgTable(
  "motorcycles",
  {
    id: serial("id").primaryKey(),
    plate: text("plate").notNull(),
    brand: text("brand").notNull(),
    model: text("model").notNull(),
    year: integer("year"),
    color: text("color"),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "restrict" }),
    nextServiceDate: date("next_service_date", { mode: "string" }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("motorcycles_plate_idx").on(t.plate),
    index("motorcycles_client_idx").on(t.clientId),
    index("motorcycles_next_service_idx").on(t.nextServiceDate),
  ],
);

export const jobs = pgTable(
  "jobs",
  {
    id: serial("id").primaryKey(),
    motorcycleId: integer("motorcycle_id")
      .notNull()
      .references(() => motorcycles.id, { onDelete: "cascade" }),
    status: jobStatus("status").notNull().default("en_taller"),
    title: text("title").notNull(),
    receivedAt: date("received_at", { mode: "string" }).notNull(),
    finishedAt: date("finished_at", { mode: "string" }),
    km: integer("km"),
    isService: boolean("is_service").notNull().default(false),
    publicSummary: text("public_summary"),
    internalNotes: text("internal_notes"),
    nextServiceKm: integer("next_service_km"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("jobs_moto_idx").on(t.motorcycleId),
    index("jobs_status_idx").on(t.status),
    index("jobs_finished_idx").on(t.finishedAt),
  ],
);

/** Comentarios públicos: son los que se ven en el historial. */
export const jobNotes = pgTable(
  "job_notes",
  {
    id: serial("id").primaryKey(),
    jobId: integer("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("job_notes_job_idx").on(t.jobId)],
);

export const jobPhotos = pgTable(
  "job_photos",
  {
    id: serial("id").primaryKey(),
    /** Foto de un trabajo; vacío en la foto de ingreso. */
    jobId: integer("job_id").references(() => jobs.id, { onDelete: "cascade" }),
    /** Foto de ingreso: la que se saca al dar de alta la moto. Vacío en las de trabajos. */
    motorcycleId: integer("motorcycle_id").references(() => motorcycles.id, {
      onDelete: "cascade",
    }),
    storageKey: text("storage_key").notNull(),
    thumbKey: text("thumb_key").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    /** La foto que representa a la moto (una; otra queda en espera si el trabajo está abierto). */
    isCover: boolean("is_cover").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index("job_photos_job_idx").on(t.jobId),
    index("job_photos_moto_idx").on(t.motorcycleId),
    check("job_photos_owner_check", sql`(${t.jobId} is null) <> (${t.motorcycleId} is null)`),
  ],
);

export const serviceTemplates = pgTable("service_templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  isService: boolean("is_service").notNull().default(true),
  checklist: text("checklist").array().notNull().default([]),
  position: integer("position").notNull().default(0),
});

export const emailLog = pgTable(
  "email_log",
  {
    id: serial("id").primaryKey(),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    motorcycleId: integer("motorcycle_id")
      .notNull()
      .references(() => motorcycles.id, { onDelete: "cascade" }),
    kind: emailKind("kind").notNull(),
    /** Fecha de vencimiento a la que refiere el aviso: si la moto vuelve antes, cambia. */
    reference: date("reference", { mode: "string" }).notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("email_log_unique_idx").on(t.motorcycleId, t.kind, t.reference)],
);

export const verifyAttempts = pgTable(
  "verify_attempts",
  {
    id: serial("id").primaryKey(),
    key: text("key").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("verify_attempts_key_idx").on(t.key, t.createdAt)],
);

export const clientsRelations = relations(clients, ({ many }) => ({
  motorcycles: many(motorcycles),
}));

export const motorcyclesRelations = relations(motorcycles, ({ one, many }) => ({
  client: one(clients, { fields: [motorcycles.clientId], references: [clients.id] }),
  jobs: many(jobs),
  /** Solo la de ingreso: las de trabajos cuelgan de cada trabajo. */
  intakePhotos: many(jobPhotos),
}));

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  motorcycle: one(motorcycles, { fields: [jobs.motorcycleId], references: [motorcycles.id] }),
  notes: many(jobNotes),
  photos: many(jobPhotos),
}));

export const jobNotesRelations = relations(jobNotes, ({ one }) => ({
  job: one(jobs, { fields: [jobNotes.jobId], references: [jobs.id] }),
}));

export const jobPhotosRelations = relations(jobPhotos, ({ one }) => ({
  job: one(jobs, { fields: [jobPhotos.jobId], references: [jobs.id] }),
  motorcycle: one(motorcycles, {
    fields: [jobPhotos.motorcycleId],
    references: [motorcycles.id],
  }),
}));

export type Client = typeof clients.$inferSelect;
export type Motorcycle = typeof motorcycles.$inferSelect;
export type Job = typeof jobs.$inferSelect;
export type JobNote = typeof jobNotes.$inferSelect;
export type JobPhoto = typeof jobPhotos.$inferSelect;
export type ServiceTemplate = typeof serviceTemplates.$inferSelect;
export type JobStatus = Job["status"];
