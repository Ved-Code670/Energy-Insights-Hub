import { pgTable, serial, integer, real, boolean, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const predictionsTable = pgTable("predictions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  meterId: text("meter_id"),
  prevReading: real("prev_reading").notNull(),
  presentReading: real("present_reading").notNull(),
  averageConsumption: real("average_consumption").notNull(),
  unitsConsumed: real("units_consumed").notNull(),
  entitlement: real("entitlement").notNull(),
  fixedCharges: real("fixed_charges").notNull(),
  energyCharges: real("energy_charges").notNull(),
  taxAmount: real("tax_amount").notNull(),
  fppca: real("fppca").notNull(),
  isSubsidized: boolean("is_subsidized").notNull(),
  subsidyAmount: real("subsidy_amount").notNull(),
  netPayable: real("net_payable").notNull(),
  riskLevel: text("risk_level").notNull(),
  remainingSafeUnits: real("remaining_safe_units").notNull(),
  mlPredictedUnits: real("ml_predicted_units").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPredictionSchema = createInsertSchema(predictionsTable).omit({ id: true, createdAt: true });
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type Prediction = typeof predictionsTable.$inferSelect;
