import { Router } from "express";
import { db, predictionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";
import { trainModel } from "../lib/ml.js";

const router = Router();

router.get("/analytics/dashboard", requireAuth, async (req, res) => {
  try {
    const records = await db
      .select()
      .from(predictionsTable)
      .where(eq(predictionsTable.userId, req.user!.userId))
      .orderBy(desc(predictionsTable.createdAt));

    const totalPredictions = records.length;
    const avgUnitsConsumed = totalPredictions
      ? records.reduce((s, r) => s + r.unitsConsumed, 0) / totalPredictions
      : 0;
    const totalSubsidySaved = records.reduce((s, r) => s + r.subsidyAmount, 0);
    const subsidyMonths = records.filter((r) => r.isSubsidized).length;
    const nonSubsidyMonths = records.filter((r) => !r.isSubsidized).length;
    const avgNetPayable = totalPredictions
      ? records.reduce((s, r) => s + r.netPayable, 0) / totalPredictions
      : 0;
    const riskDistribution = {
      safe: records.filter((r) => r.riskLevel === "safe").length,
      warning: records.filter((r) => r.riskLevel === "warning").length,
      critical: records.filter((r) => r.riskLevel === "critical").length,
      subsidy_lost: records.filter((r) => r.riskLevel === "subsidy_lost").length,
    };

    res.json({
      totalPredictions,
      avgUnitsConsumed: Math.round(avgUnitsConsumed * 10) / 10,
      totalSubsidySaved: Math.round(totalSubsidySaved * 100) / 100,
      subsidyMonths,
      nonSubsidyMonths,
      avgNetPayable: Math.round(avgNetPayable * 100) / 100,
      riskDistribution,
      lastPrediction: records[0] ?? null,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/analytics/consumption-trend", requireAuth, async (req, res) => {
  try {
    const records = await db
      .select()
      .from(predictionsTable)
      .where(eq(predictionsTable.userId, req.user!.userId))
      .orderBy(desc(predictionsTable.createdAt))
      .limit(12);

    const trend = records.reverse().map((r, i) => {
      const d = new Date(r.createdAt);
      return {
        month: d.toLocaleString("default", { month: "short", year: "2-digit" }),
        units: r.unitsConsumed,
        bill: r.netPayable,
        isSubsidized: r.isSubsidized,
        subsidyAmount: r.subsidyAmount,
      };
    });

    res.json(trend);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/analytics/ml-insights", requireAuth, async (req, res) => {
  try {
    const result = await trainModel();
    res.json({
      modelAccuracy: Math.round((1 - result.mae / 200) * 1000) / 10,
      mae: result.mae,
      r2Score: result.r2Score,
      datasetSize: result.datasetSize,
      featureImportance: result.featureImportance,
      samplePredictions: result.samplePredictions,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "ML model not available" });
  }
});

export default router;
