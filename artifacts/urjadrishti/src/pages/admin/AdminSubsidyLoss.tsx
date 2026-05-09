import { useAdminGetSubsidyLoss } from "@workspace/api-client-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

export default function AdminSubsidyLoss() {
  const { data, isLoading } = useAdminGetSubsidyLoss();

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">Subsidy Loss Patterns</h1>
          <p className="text-muted-foreground text-sm">Track when and why consumers lose Gruha Jyothi subsidy eligibility</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4"><Skeleton className="h-24 rounded-xl" /><Skeleton className="h-24 rounded-xl" /></div>
            <Skeleton className="h-64 rounded-xl" />
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-red-400/20 bg-card/60">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Total Loss Events</p>
                <p className="text-3xl font-black text-red-400">{data.totalSubsidyLossEvents}</p>
              </div>
              <div className="p-5 rounded-xl border border-amber-400/20 bg-card/60">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Affected Users</p>
                <p className="text-3xl font-black text-amber-400">{data.affectedUsers}</p>
              </div>
            </div>

            {data.totalSubsidyLossEvents === 0 ? (
              <div className="p-12 rounded-2xl border border-primary/10 bg-card/30 text-center">
                <CheckCircle className="w-12 h-12 text-emerald-400/30 mx-auto mb-4" />
                <p className="text-muted-foreground">No subsidy loss events recorded. All consumers are maintaining eligibility.</p>
              </div>
            ) : (
              <>
                {/* Monthly Loss Chart */}
                {data.monthlyLossData && data.monthlyLossData.length > 0 && (
                  <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                    <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Monthly Subsidy Loss Events</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={data.monthlyLossData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                        <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 8, color: "#e2e8f0" }} />
                        <Legend wrapperStyle={{ fontSize: 11, color: "#64748b" }} />
                        <Bar dataKey="lossEvents" name="Loss Events" fill="#f87171" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="affectedUsers" name="Affected Users" fill="#fb923c" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* Common patterns */}
                {data.commonPatterns && data.commonPatterns.length > 0 && (
                  <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                    <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Common Loss Patterns</h3>
                    <div className="space-y-3">
                      {data.commonPatterns.map((pattern, i) => (
                        <div key={i} data-testid={`row-loss-pattern-${i}`} className="flex items-center gap-3 p-3 rounded-lg border border-red-400/10 bg-red-400/5">
                          <div className="w-6 h-6 rounded-full bg-red-400/20 border border-red-400/30 flex items-center justify-center text-xs font-bold text-red-400">
                            {i + 1}
                          </div>
                          <span className="text-sm text-foreground">{pattern}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Avg units at loss */}
                <div className="p-5 rounded-xl border border-orange-400/20 bg-card/60">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Average Units at Subsidy Loss</p>
                  <p className="text-3xl font-black text-orange-400">{data.avgUnitsAtLoss.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground mt-1">kWh — average consumption when subsidy was crossed</p>
                </div>
              </>
            )}
          </div>
        ) : null}
      </div>
    </AdminLayout>
  );
}
