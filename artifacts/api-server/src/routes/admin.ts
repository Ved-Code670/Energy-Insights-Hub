import { Router } from "express";
import { db, usersTable, predictionsTable } from "@workspace/db";
import { eq, desc, ne, sql } from "drizzle-orm";
import { requireAdmin } from "../lib/auth.js";

const router = Router();

router.get("/admin/users", requireAdmin, async (req, res) => {
  try {
    const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));

    const predCounts = await db
      .select({ userId: predictionsTable.userId, count: sql<number>`count(*)::int`, lastActivity: sql<string>`max(${predictionsTable.createdAt})` })
      .from(predictionsTable)
      .groupBy(predictionsTable.userId);

    const countMap = new Map(predCounts.map((p) => [p.userId, { count: p.count, lastActivity: p.lastActivity }]));

    const result = users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      meterId: u.meterId,
      isActive: u.isActive,
      totalPredictions: countMap.get(u.id)?.count ?? 0,
      lastActivity: countMap.get(u.id)?.lastActivity ?? null,
      createdAt: u.createdAt,
    }));

    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/users/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params["id"]);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const predictions = await db
      .select()
      .from(predictionsTable)
      .where(eq(predictionsTable.userId, id))
      .orderBy(desc(predictionsTable.createdAt))
      .limit(20);

    const totalSubsidySaved = predictions.reduce((s, r) => s + r.subsidyAmount, 0);
    const subsidyMonths = predictions.filter((r) => r.isSubsidized).length;
    const nonSubsidyMonths = predictions.filter((r) => !r.isSubsidized).length;
    const avgUnitsConsumed = predictions.length
      ? predictions.reduce((s, r) => s + r.unitsConsumed, 0) / predictions.length
      : 0;

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        meterId: user.meterId,
        isActive: user.isActive,
        totalPredictions: predictions.length,
        lastActivity: predictions[0]?.createdAt ?? null,
        createdAt: user.createdAt,
      },
      predictions,
      analytics: {
        totalPredictions: predictions.length,
        avgUnitsConsumed: Math.round(avgUnitsConsumed * 10) / 10,
        totalSubsidySaved: Math.round(totalSubsidySaved * 100) / 100,
        subsidyMonths,
        nonSubsidyMonths,
        avgNetPayable: predictions.length
          ? Math.round((predictions.reduce((s, r) => s + r.netPayable, 0) / predictions.length) * 100) / 100
          : 0,
        riskDistribution: {
          safe: predictions.filter((r) => r.riskLevel === "safe").length,
          warning: predictions.filter((r) => r.riskLevel === "warning").length,
          critical: predictions.filter((r) => r.riskLevel === "critical").length,
          subsidy_lost: predictions.filter((r) => r.riskLevel === "subsidy_lost").length,
        },
        lastPrediction: predictions[0] ?? null,
      },
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/users/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params["id"]);
    const { role, isActive } = req.body as { role?: string; isActive?: boolean };
    const updateData: Record<string, unknown> = {};
    if (role !== undefined) updateData["role"] = role;
    if (isActive !== undefined) updateData["isActive"] = isActive;

    const [updated] = await db.update(usersTable).set(updateData).where(eq(usersTable.id, id)).returning();
    if (!updated) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const [predCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(predictionsTable)
      .where(eq(predictionsTable.userId, id));

    res.json({
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      meterId: updated.meterId,
      isActive: updated.isActive,
      totalPredictions: predCount?.count ?? 0,
      lastActivity: null,
      createdAt: updated.createdAt,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/users/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params["id"]);
    if (id === req.user!.userId) {
      res.status(400).json({ error: "Cannot delete your own account" });
      return;
    }
    await db.delete(predictionsTable).where(eq(predictionsTable.userId, id));
    await db.delete(usersTable).where(eq(usersTable.id, id));
    res.json({ success: true, message: "User deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/analytics", requireAdmin, async (req, res) => {
  try {
    const [userCount] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable);
    const [activeCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(usersTable)
      .where(eq(usersTable.isActive, true));
    const [predCount] = await db.select({ count: sql<number>`count(*)::int` }).from(predictionsTable);
    const allPreds = await db.select().from(predictionsTable).orderBy(desc(predictionsTable.createdAt));

    const avgConsumption = allPreds.length
      ? allPreds.reduce((s, r) => s + r.unitsConsumed, 0) / allPreds.length
      : 0;

    const subsidizedPredUserIds = new Set(allPreds.filter((r) => r.isSubsidized).map((r) => r.userId));
    const highRiskUserIds = new Set(
      allPreds.filter((r) => r.riskLevel === "critical" || r.riskLevel === "subsidy_lost").map((r) => r.userId)
    );
    const totalSubsidyAmount = allPreds.reduce((s, r) => s + r.subsidyAmount, 0);

    const monthMap = new Map<string, { predictions: number; totalUnits: number; subsidizedCount: number }>();
    for (const r of allPreds) {
      const d = new Date(r.createdAt);
      const key = d.toLocaleString("default", { month: "short", year: "2-digit" });
      const existing = monthMap.get(key) ?? { predictions: 0, totalUnits: 0, subsidizedCount: 0 };
      existing.predictions++;
      existing.totalUnits += r.unitsConsumed;
      if (r.isSubsidized) existing.subsidizedCount++;
      monthMap.set(key, existing);
    }

    const monthlyTrend = Array.from(monthMap.entries())
      .slice(-6)
      .map(([month, d]) => ({
        month,
        predictions: d.predictions,
        avgUnits: d.predictions ? Math.round((d.totalUnits / d.predictions) * 10) / 10 : 0,
        subsidizedCount: d.subsidizedCount,
      }));

    res.json({
      totalUsers: userCount?.count ?? 0,
      totalPredictions: predCount?.count ?? 0,
      activeUsers: activeCount?.count ?? 0,
      avgConsumption: Math.round(avgConsumption * 10) / 10,
      subsidizedUsers: subsidizedPredUserIds.size,
      highRiskUsers: highRiskUserIds.size,
      totalSubsidyAmount: Math.round(totalSubsidyAmount * 100) / 100,
      platformRiskDistribution: {
        safe: allPreds.filter((r) => r.riskLevel === "safe").length,
        warning: allPreds.filter((r) => r.riskLevel === "warning").length,
        critical: allPreds.filter((r) => r.riskLevel === "critical").length,
        subsidy_lost: allPreds.filter((r) => r.riskLevel === "subsidy_lost").length,
      },
      monthlyTrend,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/high-risk", requireAdmin, async (req, res) => {
  try {
    const users = await db.select().from(usersTable);
    const allPreds = await db.select().from(predictionsTable).orderBy(desc(predictionsTable.createdAt));

    const userPreds = new Map<number, typeof allPreds>();
    for (const p of allPreds) {
      const arr = userPreds.get(p.userId) ?? [];
      arr.push(p);
      userPreds.set(p.userId, arr);
    }

    const highRisk = users
      .filter((u) => {
        const preds = userPreds.get(u.id) ?? [];
        return preds.some((p) => p.riskLevel === "critical" || p.riskLevel === "subsidy_lost");
      })
      .map((u) => {
        const preds = userPreds.get(u.id) ?? [];
        const avgUnits = preds.length ? preds.reduce((s, r) => s + r.unitsConsumed, 0) / preds.length : 0;
        const criticalCount = preds.filter((p) => p.riskLevel === "critical" || p.riskLevel === "subsidy_lost").length;
        const subsidyLossRisk = preds.length ? criticalCount / preds.length : 0;
        const lastPred = preds[0];
        return {
          userId: u.id,
          userName: u.name,
          email: u.email,
          meterId: u.meterId,
          avgUnits: Math.round(avgUnits * 10) / 10,
          riskLevel: lastPred?.riskLevel ?? "safe",
          subsidyLossRisk: Math.round(subsidyLossRisk * 100) / 100,
          lastPrediction: lastPred?.createdAt?.toISOString() ?? null,
        };
      })
      .sort((a, b) => b.subsidyLossRisk - a.subsidyLossRisk);

    res.json(highRisk);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/subsidy-loss", requireAdmin, async (req, res) => {
  try {
    const lossEvents = await db
      .select()
      .from(predictionsTable)
      .where(eq(predictionsTable.isSubsidized, false))
      .orderBy(desc(predictionsTable.createdAt));

    const avgUnitsAtLoss = lossEvents.length
      ? lossEvents.reduce((s, r) => s + r.unitsConsumed, 0) / lossEvents.length
      : 0;

    const affectedUserIds = new Set(lossEvents.map((r) => r.userId));

    const monthMap = new Map<string, { lossEvents: number; totalAmount: number }>();
    for (const r of lossEvents) {
      const d = new Date(r.createdAt);
      const key = d.toLocaleString("default", { month: "short", year: "2-digit" });
      const ex = monthMap.get(key) ?? { lossEvents: 0, totalAmount: 0 };
      ex.lossEvents++;
      ex.totalAmount += r.netPayable;
      monthMap.set(key, ex);
    }

    res.json({
      totalSubsidyLossEvents: lossEvents.length,
      avgUnitsAtLoss: Math.round(avgUnitsAtLoss * 10) / 10,
      affectedUsers: affectedUserIds.size,
      commonPatterns: [
        "Festival season spikes causing cliff crossing",
        "Guest-heavy months exceeding 200-unit limit",
        "Appliance additions during summer (AC usage)",
        "Renovation work causing temporary overuse",
      ],
      monthlyLossData: Array.from(monthMap.entries()).map(([month, d]) => ({
        month,
        lossEvents: d.lossEvents,
        totalAmount: Math.round(d.totalAmount * 100) / 100,
      })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/fraud-detection", requireAdmin, async (req, res) => {
  try {
    const allPreds = await db.select().from(predictionsTable).orderBy(desc(predictionsTable.createdAt));
    const users = await db.select().from(usersTable);
    const userMap = new Map(users.map((u) => [u.id, u]));

    const alerts: Array<{
      userId: number;
      userName: string;
      alertType: string;
      severity: "low" | "medium" | "high";
      description: string;
      detectedAt: Date;
    }> = [];

    const userPreds = new Map<number, typeof allPreds>();
    for (const p of allPreds) {
      const arr = userPreds.get(p.userId) ?? [];
      arr.push(p);
      userPreds.set(p.userId, arr);
    }

    for (const [userId, preds] of userPreds.entries()) {
      const user = userMap.get(userId);
      if (!user || preds.length < 2) continue;

      for (let i = 0; i < preds.length - 1; i++) {
        const curr = preds[i];
        const prev = preds[i + 1];
        const spike = curr.unitsConsumed / (prev.unitsConsumed || 1);
        if (spike > 3) {
          alerts.push({
            userId,
            userName: user.name,
            alertType: "Abnormal Spike",
            severity: "high",
            description: `Usage jumped ${Math.round(spike * 100)}% — ${prev.unitsConsumed} → ${curr.unitsConsumed} units. Possible meter fault or unauthorized usage.`,
            detectedAt: curr.createdAt,
          });
        }

        if (curr.unitsConsumed === 0 && prev.unitsConsumed > 50) {
          alerts.push({
            userId,
            userName: user.name,
            alertType: "Zero Reading",
            severity: "medium",
            description: `Zero consumption recorded after ${prev.unitsConsumed} units in prior reading. Possible meter bypass or error.`,
            detectedAt: curr.createdAt,
          });
        }
      }

      const subsidizedHigh = preds.filter((p) => p.isSubsidized && p.unitsConsumed > 180);
      if (subsidizedHigh.length >= 3) {
        alerts.push({
          userId,
          userName: user.name,
          alertType: "Subsidy Cliff Gaming",
          severity: "medium",
          description: `Consumer consistently uses 180-200 units to maintain subsidy. Possible deliberate usage capping.`,
          detectedAt: preds[0].createdAt,
        });
      }
    }

    alerts.sort((a, b) => b.detectedAt.getTime() - a.detectedAt.getTime());
    res.json(alerts.slice(0, 50).map((a) => ({ ...a, detectedAt: a.detectedAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
