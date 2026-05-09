export interface BillingInput {
  prevReading: number;
  presentReading: number;
  averageConsumption: number;
}

export interface BillingResult {
  unitsConsumed: number;
  entitlement: number;
  fixedCharges: number;
  energyCharges: number;
  taxAmount: number;
  fppca: number;
  isSubsidized: boolean;
  subsidyAmount: number;
  netPayable: number;
  riskLevel: "safe" | "warning" | "critical" | "subsidy_lost";
  remainingSafeUnits: number;
  billingSummary: string;
}

export function calculateBill(input: BillingInput): BillingResult {
  const { prevReading, presentReading, averageConsumption } = input;

  const unitsConsumed = Math.max(0, presentReading - prevReading);

  const entitlement = Math.min(averageConsumption * 1.1, 200);

  const fixedCharges = 115;
  const energyCharges = unitsConsumed * 7;
  const taxAmount = (energyCharges + fixedCharges) * 0.09;
  const fppca = -(unitsConsumed * 0.2);

  const grossBill = energyCharges + fixedCharges + taxAmount + fppca;

  const isSubsidized = unitsConsumed <= entitlement && unitsConsumed <= 200;

  let subsidyAmount = 0;
  let netPayable = 0;

  if (isSubsidized) {
    subsidyAmount = Math.max(0, grossBill);
    netPayable = 0;
  } else {
    subsidyAmount = 0;
    netPayable = grossBill;
  }

  const remainingSafeUnits = Math.max(0, Math.min(entitlement, 200) - unitsConsumed);

  let riskLevel: BillingResult["riskLevel"];
  if (!isSubsidized) {
    riskLevel = "subsidy_lost";
  } else if (remainingSafeUnits <= 5) {
    riskLevel = "critical";
  } else if (remainingSafeUnits <= 20) {
    riskLevel = "warning";
  } else {
    riskLevel = "safe";
  }

  const billingSummary = isSubsidized
    ? `Subsidy applied — ₹0 payable. You saved ₹${subsidyAmount.toFixed(2)}.`
    : `Subsidy lost — ₹${netPayable.toFixed(2)} payable. Crossed ${unitsConsumed > 200 ? "200-unit cliff" : "entitlement"} limit.`;

  return {
    unitsConsumed,
    entitlement,
    fixedCharges,
    energyCharges,
    taxAmount,
    fppca,
    isSubsidized,
    subsidyAmount,
    netPayable,
    riskLevel,
    remainingSafeUnits,
    billingSummary,
  };
}

export function calculateBillFromUnits(
  unitsConsumed: number,
  averageConsumption: number
): Omit<BillingResult, "unitsConsumed"> {
  const entitlement = Math.min(averageConsumption * 1.1, 200);
  const fixedCharges = 115;
  const energyCharges = unitsConsumed * 7;
  const taxAmount = (energyCharges + fixedCharges) * 0.09;
  const fppca = -(unitsConsumed * 0.2);
  const grossBill = energyCharges + fixedCharges + taxAmount + fppca;
  const isSubsidized = unitsConsumed <= entitlement && unitsConsumed <= 200;
  const subsidyAmount = isSubsidized ? Math.max(0, grossBill) : 0;
  const netPayable = isSubsidized ? 0 : grossBill;
  const remainingSafeUnits = Math.max(0, Math.min(entitlement, 200) - unitsConsumed);

  let riskLevel: BillingResult["riskLevel"];
  if (!isSubsidized) {
    riskLevel = "subsidy_lost";
  } else if (remainingSafeUnits <= 5) {
    riskLevel = "critical";
  } else if (remainingSafeUnits <= 20) {
    riskLevel = "warning";
  } else {
    riskLevel = "safe";
  }

  const billingSummary = isSubsidized
    ? `Subsidy applied — ₹0 payable. Saved ₹${subsidyAmount.toFixed(2)}.`
    : `Subsidy lost — ₹${netPayable.toFixed(2)} payable.`;

  return {
    entitlement,
    fixedCharges,
    energyCharges,
    taxAmount,
    fppca,
    isSubsidized,
    subsidyAmount,
    netPayable,
    riskLevel,
    remainingSafeUnits,
    billingSummary,
  };
}
