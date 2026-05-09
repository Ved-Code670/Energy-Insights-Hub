import bcrypt from "bcryptjs";
import { db, usersTable, predictionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  const adminHash = await bcrypt.hash("admin2026", 10);
  const userHash = await bcrypt.hash("user2026", 10);

  const userData = [
    { email: "admin@urjadrishti.gov.in", password: adminHash, name: "System Administrator", role: "admin", meterId: null },
    { email: "priya.sharma@gmail.com", password: userHash, name: "Priya Sharma", role: "user", meterId: "HES-2026-0001" },
    { email: "rahul.kumar@gmail.com", password: userHash, name: "Rahul Kumar", role: "user", meterId: "HES-2026-0042" },
    { email: "anita.nair@gmail.com", password: userHash, name: "Anita Nair", role: "user", meterId: "HES-2026-0015" },
    { email: "vikram.rao@gmail.com", password: userHash, name: "Vikram Rao", role: "user", meterId: "HES-2026-0087" },
  ];

  const insertedUsers: { id: number; email: string }[] = [];

  for (const u of userData) {
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, u.email)).limit(1);
    if (existing.length > 0) {
      console.log(`User ${u.email} already exists, skipping`);
      insertedUsers.push({ id: existing[0].id, email: existing[0].email });
      continue;
    }
    const [inserted] = await db.insert(usersTable).values(u).returning({ id: usersTable.id, email: usersTable.email });
    insertedUsers.push(inserted);
    console.log(`Created user: ${u.email}`);
  }

  const regularUsers = insertedUsers.filter((u) => !u.email.includes("admin"));

  const samplePredictions = [
    { prevReading: 10910, presentReading: 11164, averageConsumption: 48, unitsConsumed: 254, entitlement: 52.8, fixedCharges: 115, energyCharges: 1778, taxAmount: 170.37, fppca: -50.8, isSubsidized: false, subsidyAmount: 0, netPayable: 2012.57, riskLevel: "subsidy_lost", remainingSafeUnits: 0, mlPredictedUnits: 258 },
    { prevReading: 11164, presentReading: 11292, averageConsumption: 48, unitsConsumed: 128, entitlement: 52.8, fixedCharges: 115, energyCharges: 896, taxAmount: 91.89, fppca: -25.6, isSubsidized: false, subsidyAmount: 0, netPayable: 1077.29, riskLevel: "subsidy_lost", remainingSafeUnits: 0, mlPredictedUnits: 132 },
    { prevReading: 11292, presentReading: 11340, averageConsumption: 48, unitsConsumed: 48, entitlement: 52.8, fixedCharges: 115, energyCharges: 336, taxAmount: 40.59, fppca: -9.6, isSubsidized: true, subsidyAmount: 481.99, netPayable: 0, riskLevel: "warning", remainingSafeUnits: 4.8, mlPredictedUnits: 50 },
  ];

  const samplePredictions2 = [
    { prevReading: 17312, presentReading: 17357, averageConsumption: 139, unitsConsumed: 45, entitlement: 152.9, fixedCharges: 115, energyCharges: 315, taxAmount: 38.7, fppca: -9, isSubsidized: true, subsidyAmount: 459.7, netPayable: 0, riskLevel: "safe", remainingSafeUnits: 107.9, mlPredictedUnits: 47 },
    { prevReading: 17357, presentReading: 17520, averageConsumption: 139, unitsConsumed: 163, entitlement: 152.9, fixedCharges: 115, energyCharges: 1141, taxAmount: 113.04, fppca: -32.6, isSubsidized: false, subsidyAmount: 0, netPayable: 1336.44, riskLevel: "subsidy_lost", remainingSafeUnits: 0, mlPredictedUnits: 158 },
  ];

  const datasets = [samplePredictions, samplePredictions2];

  for (let i = 0; i < regularUsers.length && i < datasets.length; i++) {
    const user = regularUsers[i];
    const dataset = datasets[i];
    for (const p of dataset) {
      await db.insert(predictionsTable).values({ userId: user.id, ...p });
    }
    console.log(`Seeded ${dataset.length} predictions for ${user.email}`);
  }

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
