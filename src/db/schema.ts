import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Mirrors src/db/migrations/0001_init.sql (the SQL file is the source of truth). */
export const registrations = pgTable("registrations", {
  id: uuid("id").primaryKey().defaultRandom(),
  ticketNumber: integer("ticket_number").notNull(),
  token: text("token").notNull(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  phoneE164: text("phone_e164").notNull(),
  email: text("email").notNull(),
  mcUsername: text("mc_username"),
  termsVersion: text("terms_version").notNull(),
  termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true }).notNull(),
  status: text("status", { enum: ["active", "cancelled"] })
    .notNull()
    .default("active"),
  checkedInAt: timestamp("checked_in_at", { withTimezone: true }),
  ipHash: text("ip_hash"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
});

export const eventConfig = pgTable("event_config", {
  id: integer("id").primaryKey(),
  capacity: integer("capacity").notNull(),
  opensAt: timestamp("opens_at", { withTimezone: true }),
  closesAt: timestamp("closes_at", { withTimezone: true }),
});

export type Registration = typeof registrations.$inferSelect;
