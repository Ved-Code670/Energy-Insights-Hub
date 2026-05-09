import { Router } from "express";
import { db, predictionsTable, notificationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";
import { calculateBill } from "../lib/billing.js";
import { predictUnits } from "../lib/ml.js";

const router = Router();

function buildNotification(riskLevel: string, unitsConsumed: number, remainingSafeUnits: number): { type: string; title: string; message: string } | null {
  if (riskLevel === "subsidy_lost") {
    return {
      type: "subsidy_lost",
      title: "Subsidy Lost",
      message: `You've consumed ${unitsConsumed.toFixed(0)} units this month — crossing the 200-unit Gruha Jyothi limit. Full bill applies with no subsidy.`,
    };
  }
  if (riskLevel === "critical") {
    return {
      type: "critical",
      title: "Critical Risk — Subsidy Cliff Near",
      message: `Only ${remainingSafeUnits.toFixed(0)} safe units remain. You've used ${unitsConsumed.toFixed(0)} units. Reduce usage immediately to keep your Gruha Jyothi subsidy.`,
    };
  }
  if (riskLevel === "warning") {
    return {
      type: "warning",
      title: "Subsidy Warning",
      message: `You have ${remainingSafeUnits.toFixed(0)} safe units left this month after using ${unitsConsumed.toFixed(0)} units. Monitor your usage carefully.`,
    };
  }
  return null;
}

router.post("/predictions", requireAuth, async (req, res) => {
  try {
    const { prevReading, presentReading, averageConsumption, meterId } = req.body as {
      prevReading: number;
      presentReading: number;
      averageConsumption: number;
      meterId?: string;
    };
    if (prevReading == null || presentReading == null || averageConsumption == null) {
      res.status(400).json({ error: "prevReading, presentReading, averageConsumption required" });
      return;
    }

    const billing = calculateBill({ prevReading, presentReading, averageConsumption });
    const mlPredictedUnits = predictUnits(prevReading, averageConsumption);

    const [record] = await db
      .insert(predictionsTable)
      .values({
        userId: req.user!.userId,
        meterId: meterId ?? null,
        prevReading,
        presentReading,
        averageConsumption,
        unitsConsumed: billing.unitsConsumed,
        entitlement: billing.entitlement,
        fixedCharges: billing.fixedCharges,
        energyCharges: billing.energyCharges,
        taxAmount: billing.taxAmount,
        fppca: billing.fppca,
        isSubsidized: billing.isSubsidized,
        subsidyAmount: billing.subsidyAmount,
        netPayable: billing.netPayable,
        riskLevel: billing.riskLevel,
        remainingSafeUnits: billing.remainingSafeUnits,
        mlPredictedUnits,
      })
      .returning();

    const notif = buildNotification(billing.riskLevel, billing.unitsConsumed, billing.remainingSafeUnits);
    if (notif) {
      await db.insert(notificationsTable).values({
        userId: req.user!.userId,
        type: notif.type,
        title: notif.title,
        message: notif.message,
        riskLevel: billing.riskLevel,
        unitsConsumed: billing.unitsConsumed.toFixed(0),
      });
    }

    res.json({ ...billing, mlPredictedUnits, id: record.id });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/predictions", requireAuth, async (req, res) => {
  try {
    const records = await db
      .select()
      .from(predictionsTable)
      .where(eq(predictionsTable.userId, req.user!.userId))
      .orderBy(desc(predictionsTable.createdAt))
      .limit(50);
    res.json(records);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/predictions/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params["id"]);
    const [record] = await db
      .select()
      .from(predictionsTable)
      .where(eq(predictionsTable.id, id))
      .limit(1);
    if (!record || record.userId !== req.user!.userId) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(record);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
