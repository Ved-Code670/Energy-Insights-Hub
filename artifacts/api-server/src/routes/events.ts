import { Router } from "express";
import { db, eventsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";
import { calculateBillFromUnits } from "../lib/billing.js";

const router = Router();

const EVENT_UNITS_PER_DAY: Record<string, number> = {
  festival: 15,
  party: 10,
  guests: 8,
  renovation: 20,
  other: 5,
};

router.post("/events/simulate", requireAuth, async (req, res) => {
  try {
    const { eventType, durationDays, extraAppliances, guestCount, currentUnits, averageConsumption, description } = req.body as {
      eventType: string;
      durationDays: number;
      extraAppliances?: number;
      guestCount?: number;
      currentUnits: number;
      averageConsumption: number;
      description?: string;
    };

    const baseUnitsPerDay = EVENT_UNITS_PER_DAY[eventType] ?? 5;
    const guestMultiplier = guestCount ? 1 + guestCount * 0.05 : 1;
    const applianceExtra = (extraAppliances ?? 0) * 2;
    const extraUnits = (baseUnitsPerDay * durationDays * guestMultiplier) + applianceExtra;

    const projectedTotalUnits = currentUnits + extraUnits;

    const baseBilling = calculateBillFromUnits(currentUnits, averageConsumption);
    const projectedBilling = calculateBillFromUnits(projectedTotalUnits, averageConsumption);

    const subsidyImpact = projectedBilling.isSubsidized
      ? "Subsidy maintained — projected usage within entitlement."
      : `Subsidy will be LOST — projected ${projectedTotalUnits.toFixed(0)} units crosses the 200-unit cliff.`;

    const recommendation = projectedTotalUnits > 200
      ? `Reduce event duration by ${Math.ceil((projectedTotalUnits - 200) / (extraUnits / durationDays))} days or minimize appliance usage to stay under the subsidy cliff.`
      : `Safe to proceed. You have ${(200 - projectedTotalUnits).toFixed(0)} units of buffer remaining.`;

    const [record] = await db
      .insert(eventsTable)
      .values({
        userId: req.user!.userId,
        eventType,
        durationDays,
        extraUnits: Math.round(extraUnits * 100) / 100,
        projectedTotalUnits: Math.round(projectedTotalUnits * 100) / 100,
        riskLevel: projectedBilling.riskLevel,
        projectedBill: Math.round(projectedBilling.netPayable * 100) / 100,
        description: description ?? null,
      })
      .returning();

    res.json({
      baseUnits: currentUnits,
      extraUnits: Math.round(extraUnits * 100) / 100,
      projectedTotalUnits: Math.round(projectedTotalUnits * 100) / 100,
      subsidyImpact,
      projectedBill: Math.round(projectedBilling.netPayable * 100) / 100,
      baseBill: Math.round(baseBilling.netPayable * 100) / 100,
      billIncrease: Math.round((projectedBilling.netPayable - baseBilling.netPayable) * 100) / 100,
      riskLevel: projectedBilling.riskLevel,
      recommendation,
      id: record.id,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/events", requireAuth, async (req, res) => {
  try {
    const records = await db
      .select()
      .from(eventsTable)
      .where(eq(eventsTable.userId, req.user!.userId))
      .orderBy(desc(eventsTable.createdAt))
      .limit(20);
    res.json(records);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
