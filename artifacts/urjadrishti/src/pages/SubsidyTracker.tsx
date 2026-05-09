import { useGetPredictions } from "@workspace/api-client-react";
import UserLayout from "@/components/layout/UserLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, CheckCircle, XCircle, AlertTriangle, TrendingDown } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";

const riskColors = {
  safe: "#34d399",
  warning: "#fbbf24",
  critical: "#fb923c",
  subsidy_lost: "#f87171",
};

const riskLabel = {
  safe: "Safe",
  warning: "Warning",
  critical: "Critical",
  subsidy_lost: "Subsidy Lost",
};

export default function SubsidyTracker() {
  const { data: predictions, isLoading } = useGetPredictions();

  const subsidized = predictions?.filter((p) => p.isSubsidized) ?? [];
  const nonSubsidized = predictions?.filter((p) => !p.isSubsidized) ?? [];
  const totalSaved = subsidized.reduce((s, p) => s + p.subsidyAmount, 0);

  const chartData = (predictions ?? [])
    .slice()
    .reverse()
    .map((p, i) => ({
      label: `#${i + 1}`,
      subsidyAmount: p.subsidyAmount,
      netPayable: p.netPayable,
      isSubsidized: p.isSubsidized,
      units: p.unitsConsumed,
    }));

  const riskData = predictions
    ? Object.entries(
        predictions.reduce((acc, p) => {
          acc[p.riskLevel] = (acc[p.riskLevel] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      ).map(([name, count]) => ({ name: riskLabel[name as keyof typeof riskLabel] || name, count, key: name }))
    : [];

  return (
    <UserLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">Subsidy Tracker</h1>
          <p className="text-muted-foreground text-sm">Monitor your Gruha Jyothi subsidy eligibility and savings history</p>
        </div>

        {isLoading && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        )}

        {!isLoading && predictions && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="p-5 rounded-xl border border-emerald-400/20 bg-card/60 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Subsidized</span>
                </div>
                <p className="text-2xl font-black text-emerald-400">{subsidized.length}</p>
                <p className="text-xs text-muted-foreground mt-1">months with subsidy</p>
              </div>
              <div className="p-5 rounded-xl border border-red-400/20 bg-card/60 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-2">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Without Subsidy</span>
                </div>
                <p className="text-2xl font-black text-red-400">{nonSubsidized.length}</p>
                <p className="text-xs text-muted-foreground mt-1">months billed</p>
              </div>
              <div className="p-5 rounded-xl border border-primary/20 bg-card/60 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Total Saved</span>
                </div>
                <p className="text-2xl font-black text-primary">₹{totalSaved.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground mt-1">subsidy received</p>
              </div>
            </div>

            {/* Charts */}
            {chartData.length > 0 ? (
              <div className="grid lg:grid-cols-2 gap-6 mb-8">
                <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                  <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Subsidy vs Bill History</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="subsidyGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="billGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} width={50} />
                      <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, color: "#e2e8f0" }} />
                      <Area type="monotone" dataKey="subsidyAmount" name="Subsidy" stroke="#34d399" fill="url(#subsidyGrad)" strokeWidth={2} />
                      <Area type="monotone" dataKey="netPayable" name="Net Payable" stroke="#f87171" fill="url(#billGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                  <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Risk Distribution</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={riskData}>
                      <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, color: "#e2e8f0" }} />
                      <Bar dataKey="count" name="Count" radius={[4, 4, 0, 0]}>
                        {riskData.map((d) => (
                          <Cell key={d.key} fill={riskColors[d.key as keyof typeof riskColors] || "#64748b"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-xl border border-primary/10 bg-card/30 text-center mb-8">
                <TrendingDown className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">No predictions yet. Run a prediction on the Dashboard to see your subsidy history.</p>
              </div>
            )}

            {/* History Table */}
            {predictions.length > 0 && (
              <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Prediction History</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-primary/10">
                        {["Date", "Units", "Subsidy", "Net Payable", "Risk"].map((h) => (
                          <th key={h} className="text-left text-xs text-muted-foreground uppercase tracking-wider pb-3 pr-4">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-primary/5">
                      {predictions.map((p) => (
                        <tr key={p.id} data-testid={`row-prediction-${p.id}`} className="hover:bg-primary/5 transition-colors">
                          <td className="py-3 pr-4 text-muted-foreground text-xs">{new Date(p.createdAt).toLocaleDateString()}</td>
                          <td className="py-3 pr-4 font-mono">{p.unitsConsumed.toFixed(0)}</td>
                          <td className="py-3 pr-4">
                            {p.isSubsidized ? (
                              <span className="text-emerald-400 font-semibold">₹{p.subsidyAmount.toFixed(0)}</span>
                            ) : (
                              <span className="text-red-400">None</span>
                            )}
                          </td>
                          <td className="py-3 pr-4 font-mono">₹{p.netPayable.toFixed(2)}</td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${p.riskLevel === "safe" ? "bg-emerald-400/10 text-emerald-400" : p.riskLevel === "warning" ? "bg-amber-400/10 text-amber-400" : p.riskLevel === "critical" ? "bg-orange-400/10 text-orange-400" : "bg-red-400/10 text-red-400"}`}>
                              {riskLabel[p.riskLevel as keyof typeof riskLabel] || p.riskLevel}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </UserLayout>
  );
}
