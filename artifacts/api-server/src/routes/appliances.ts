import { Router } from "express";
import { requireAuth } from "../lib/auth.js";

const router = Router();

const APPLIANCE_DEFAULTS: Record<string, { watts: number }> = {
  AC: { watts: 1500 },
  Fan: { watts: 75 },
  Refrigerator: { watts: 150 },
  TV: { watts: 100 },
  "Washing Machine": { watts: 500 },
  Heater: { watts: 2000 },
};

router.post("/appliances/estimate", requireAuth, async (req, res) => {
  try {
    const { appliances } = req.body as {
      appliances: Array<{
        name: string;
        watts: number;
        hoursPerDay: number;
        daysPerMonth: number;
        quantity?: number;
      }>;
    };
    if (!Array.isArray(appliances) || appliances.length === 0) {
      res.status(400).json({ error: "appliances array is required" });
      return;
    }

    const breakdown = appliances.map((a) => {
      const qty = a.quantity ?? 1;
      const units = (a.watts * qty * a.hoursPerDay * a.daysPerMonth) / 1000;
      const cost = units * 7;
      return { name: a.name, units: Math.round(units * 100) / 100, cost: Math.round(cost * 100) / 100, percentage: 0 };
    });

    const totalUnits = breakdown.reduce((s, b) => s + b.units, 0);
    const estimatedCost = breakdown.reduce((s, b) => s + b.cost, 0);

    breakdown.forEach((b) => {
      b.percentage = totalUnits > 0 ? Math.round((b.units / totalUnits) * 1000) / 10 : 0;
    });

    const subsidyImpact =
      totalUnits <= 200
        ? `Total ${totalUnits.toFixed(1)} units — within subsidy limit (200 units). No bill expected.`
        : `Total ${totalUnits.toFixed(1)} units — exceeds 200-unit subsidy cliff by ${(totalUnits - 200).toFixed(1)} units. Bill: ₹${estimatedCost.toFixed(2)}.`;

    res.json({ totalUnits: Math.round(totalUnits * 100) / 100, estimatedCost: Math.round(estimatedCost * 100) / 100, subsidyImpact, breakdown });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
