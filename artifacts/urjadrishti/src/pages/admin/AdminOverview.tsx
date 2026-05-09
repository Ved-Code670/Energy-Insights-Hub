import { useAdminGetAnalytics } from "@workspace/api-client-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Activity, Shield, AlertTriangle, TrendingDown, Brain } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function AdminOverview() {
  const { data, isLoading } = useAdminGetAnalytics();

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">Admin Overview</h1>
          <p className="text-muted-foreground text-sm">Platform-wide energy intelligence statistics</p>
        </div>

        {isLoading && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        )}

        {!isLoading && data && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Users", value: data.totalUsers, icon: Users, color: "text-primary", border: "border-primary/20" },
                { label: "Total Predictions", value: data.totalPredictions, icon: Activity, color: "text-secondary", border: "border-secondary/20" },
                { label: "Subsidized Users", value: data.subsidizedUsers, icon: Shield, color: "text-emerald-400", border: "border-emerald-400/20" },
                { label: "High-Risk Users", value: data.highRiskUsers, icon: AlertTriangle, color: "text-red-400", border: "border-red-400/20" },
              ].map(({ label, value, icon: Icon, color, border }) => (
                <div key={label} className={`p-5 rounded-xl border bg-card/60 backdrop-blur-sm ${border}`} data-testid={`stat-admin-${label.toLowerCase().replace(/\s+/g, "-")}`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <p className={`text-3xl font-black ${color}`}>{value}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-6">
              <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Avg Consumption</p>
                  <TrendingDown className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-3xl font-black text-amber-400">{data.avgConsumption.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground mt-1">kWh per prediction</p>
              </div>
              <div className="p-5 rounded-xl border border-emerald-400/20 bg-card/60">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Subsidy Disbursed</p>
                  <Brain className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-3xl font-black text-emerald-400">₹{data.totalSubsidyAmount.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground mt-1">Gruha Jyothi savings</p>
              </div>
            </div>

            {/* Risk Distribution */}
            <div className="p-5 rounded-xl border border-primary/20 bg-card/60 mb-6">
              <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Platform Risk Distribution</h3>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { key: "safe", label: "Safe", color: "text-emerald-400", bg: "bg-emerald-400/10", value: data.platformRiskDistribution.safe },
                  { key: "warning", label: "Warning", color: "text-amber-400", bg: "bg-amber-400/10", value: data.platformRiskDistribution.warning },
                  { key: "critical", label: "Critical", color: "text-orange-400", bg: "bg-orange-400/10", value: data.platformRiskDistribution.critical },
                  { key: "subsidy_lost", label: "Lost", color: "text-red-400", bg: "bg-red-400/10", value: data.platformRiskDistribution.subsidy_lost },
                ].map(({ key, label, color, bg, value }) => (
                  <div key={key} className={`p-4 rounded-xl ${bg} text-center`} data-testid={`risk-${key}`}>
                    <p className={`text-2xl font-black ${color}`}>{value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Monthly Trend */}
            {data.monthlyTrend && data.monthlyTrend.length > 0 && (
              <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Monthly Predictions Trend</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(124,58,237,0.3)", borderRadius: 8, color: "#e2e8f0" }} />
                    <Bar dataKey="predictions" name="Predictions" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="subsidizedCount" name="Subsidized" fill="#34d399" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
