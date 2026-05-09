import { useState } from "react";
import { useEstimateAppliances } from "@workspace/api-client-react";
import type { ApplianceEstimate } from "@workspace/api-client-react";
import UserLayout from "@/components/layout/UserLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Cpu, Plus, Trash2, Zap, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface Appliance {
  name: string;
  watts: number;
  hoursPerDay: number;
  daysPerMonth: number;
  quantity: number;
}

const PRESETS: Appliance[] = [
  { name: "AC", watts: 1500, hoursPerDay: 8, daysPerMonth: 30, quantity: 1 },
  { name: "Fan", watts: 75, hoursPerDay: 12, daysPerMonth: 30, quantity: 2 },
  { name: "Refrigerator", watts: 150, hoursPerDay: 24, daysPerMonth: 30, quantity: 1 },
  { name: "TV", watts: 100, hoursPerDay: 6, daysPerMonth: 30, quantity: 1 },
  { name: "Washing Machine", watts: 500, hoursPerDay: 1, daysPerMonth: 15, quantity: 1 },
  { name: "Heater", watts: 2000, hoursPerDay: 2, daysPerMonth: 30, quantity: 1 },
];

const CHART_COLORS = ["#00d4ff", "#7c3aed", "#34d399", "#fbbf24", "#f87171", "#fb923c"];

export default function Appliances() {
  const [appliances, setAppliances] = useState<Appliance[]>([
    { name: "Fan", watts: 75, hoursPerDay: 12, daysPerMonth: 30, quantity: 2 },
    { name: "Refrigerator", watts: 150, hoursPerDay: 24, daysPerMonth: 30, quantity: 1 },
    { name: "TV", watts: 100, hoursPerDay: 6, daysPerMonth: 30, quantity: 1 },
  ]);
  const [result, setResult] = useState<ApplianceEstimate | null>(null);
  const estimate = useEstimateAppliances();

  const addAppliance = () => {
    setAppliances([...appliances, { name: "New Appliance", watts: 100, hoursPerDay: 4, daysPerMonth: 30, quantity: 1 }]);
  };

  const addPreset = (preset: Appliance) => {
    setAppliances([...appliances, { ...preset }]);
  };

  const removeAppliance = (idx: number) => {
    setAppliances(appliances.filter((_, i) => i !== idx));
  };

  const update = (idx: number, key: keyof Appliance, value: string | number) => {
    setAppliances(appliances.map((a, i) => i === idx ? { ...a, [key]: value } : a));
  };

  const runEstimate = () => {
    estimate.mutate(
      { data: { appliances } },
      { onSuccess: (res) => setResult(res) }
    );
  };

  return (
    <UserLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">Appliance Auditor</h1>
          <p className="text-muted-foreground text-sm">Calculate how each appliance contributes to your monthly energy bill</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left: Appliance List */}
          <div>
            {/* Presets */}
            <div className="mb-5">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Quick Add</p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    onClick={() => addPreset(p)}
                    data-testid={`button-preset-${p.name.toLowerCase().replace(/\s+/g, "-")}`}
                    className="px-3 py-1.5 rounded-lg border border-primary/20 text-xs text-primary hover:bg-primary/10 transition-colors"
                  >
                    + {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Appliance rows */}
            <div className="space-y-3 mb-4">
              {appliances.map((app, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-primary/15 bg-card/50 backdrop-blur-sm" data-testid={`card-appliance-${idx}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Cpu className="w-4 h-4 text-primary flex-shrink-0" />
                    <Input
                      value={app.name}
                      onChange={(e) => update(idx, "name", e.target.value)}
                      className="flex-1 bg-transparent border-0 p-0 h-auto font-medium text-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
                      data-testid={`input-appliance-name-${idx}`}
                    />
                    <button onClick={() => removeAppliance(idx)} className="text-muted-foreground hover:text-destructive transition-colors" data-testid={`button-remove-appliance-${idx}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { key: "watts" as const, label: "Watts", suffix: "W" },
                      { key: "hoursPerDay" as const, label: "Hrs/Day", suffix: "h" },
                      { key: "daysPerMonth" as const, label: "Days/Mo", suffix: "d" },
                      { key: "quantity" as const, label: "Qty", suffix: "x" },
                    ].map(({ key, label, suffix }) => (
                      <div key={key}>
                        <p className="text-[10px] text-muted-foreground mb-1 uppercase tracking-wider">{label}</p>
                        <div className="relative">
                          <Input
                            type="number"
                            value={app[key]}
                            onChange={(e) => update(idx, key, parseFloat(e.target.value) || 0)}
                            className="bg-muted/30 border-primary/20 text-sm h-8 font-mono pr-6"
                            data-testid={`input-${key}-${idx}`}
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">{suffix}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={addAppliance} data-testid="button-add-appliance" className="border-primary/20 text-primary hover:bg-primary/10 flex-1">
                <Plus className="w-4 h-4 mr-2" /> Add Appliance
              </Button>
              <Button onClick={runEstimate} disabled={estimate.isPending || appliances.length === 0} data-testid="button-estimate" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_16px_rgba(0,212,255,0.4)] flex-1">
                {estimate.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Estimating...</> : <><Zap className="w-4 h-4 mr-2" /> Estimate</>}
              </Button>
            </div>
          </div>

          {/* Right: Results */}
          <div>
            {!result ? (
              <div className="h-full min-h-64 flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-primary/10 bg-card/30">
                <Cpu className="w-10 h-10 text-primary/30 mb-3" />
                <p className="text-muted-foreground text-sm">Add your appliances and click Estimate to see your monthly energy breakdown</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Summary cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl border border-primary/20 bg-card/60 text-center">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Units</p>
                    <p className="text-2xl font-black text-primary">{result.totalUnits.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">kWh / month</p>
                  </div>
                  <div className="p-4 rounded-xl border border-secondary/20 bg-card/60 text-center">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Est. Cost</p>
                    <p className="text-2xl font-black text-secondary">₹{result.estimatedCost.toFixed(0)}</p>
                    <p className="text-xs text-muted-foreground">per month</p>
                  </div>
                </div>

                {/* Subsidy impact */}
                <div className={`p-4 rounded-xl border text-sm ${result.totalUnits <= 200 ? "border-emerald-400/20 bg-emerald-400/5 text-emerald-400" : "border-red-400/20 bg-red-400/5 text-red-400"}`}>
                  {result.subsidyImpact}
                </div>

                {/* Chart */}
                <div className="p-4 rounded-xl border border-primary/20 bg-card/60">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">Usage Breakdown</p>
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={result.breakdown} layout="vertical">
                      <XAxis type="number" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis dataKey="name" type="category" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
                      <Tooltip
                        contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, color: "#e2e8f0" }}
                        formatter={(v: number, name: string) => [`${v.toFixed(1)} ${name === "units" ? "kWh" : "%"}`, name]}
                      />
                      <Bar dataKey="units" name="Units" radius={[0, 4, 4, 0]}>
                        {result.breakdown.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Table */}
                <div className="rounded-xl border border-primary/15 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/20">
                      <tr>
                        {["Appliance", "Units", "Cost", "Share"].map((h) => (
                          <th key={h} className="text-left text-xs text-muted-foreground uppercase tracking-wider py-2.5 px-3">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-primary/5">
                      {result.breakdown.map((b, i) => (
                        <tr key={i} data-testid={`row-appliance-result-${i}`} className="hover:bg-primary/5 transition-colors">
                          <td className="py-2.5 px-3 font-medium">{b.name}</td>
                          <td className="py-2.5 px-3 font-mono text-primary">{b.units.toFixed(1)}</td>
                          <td className="py-2.5 px-3 font-mono">₹{b.cost.toFixed(0)}</td>
                          <td className="py-2.5 px-3 text-muted-foreground">{b.percentage.toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
