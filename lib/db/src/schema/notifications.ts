import { pgTable, text, serial, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const notificationsTable = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // "warning" | "critical" | "subsidy_lost" | "safe_restored"
  title: text("title").notNull(),
  message: text("message").notNull(),
  riskLevel: text("risk_level").notNull(),
  unitsConsumed: text("units_consumed").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Notification = typeof notificationsTable.$inferSelect;
