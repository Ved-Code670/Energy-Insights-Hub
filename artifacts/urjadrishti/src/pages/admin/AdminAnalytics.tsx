import { useAdminGetAnalytics } from "@workspace/api-client-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart2 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, Legend, PieChart, Pie, Cell
} from "recharts";

const RISK_COLORS = { safe: "#34d399", warning: "#fbbf24", critical: "#fb923c", subsidy_lost: "#f87171" };

export default function AdminAnalytics() {
  const { data, isLoading } = useAdminGetAnalytics();

  const riskPieData = data
    ? Object.entries(data.platformRiskDistribution).map(([k, v]) => ({
        name: k.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        value: v,
        color: RISK_COLORS[k as keyof typeof RISK_COLORS],
        key: k,
      })).filter((d) => d.value > 0)
    : [];

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">Consumption Analytics</h1>
          <p className="text-muted-foreground text-sm">Platform-wide energy consumption insights and billing patterns</p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-64 rounded-xl" />
            <div className="grid lg:grid-cols-2 gap-6">
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Active Users", value: data.activeUsers, color: "text-primary" },
                { label: "Avg Consumption", value: `${data.avgConsumption.toFixed(1)} kWh`, color: "text-amber-400" },
                { label: "Total Predictions", value: data.totalPredictions, color: "text-secondary" },
                { label: "Subsidy Disbursed", value: `₹${data.totalSubsidyAmount.toFixed(0)}`, color: "text-emerald-400" },
              ].map(({ label, value, color }) => (
                <div key={label} className="p-4 rounded-xl border border-primary/15 bg-card/60" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{label}</p>
                  <p className={`text-2xl font-black ${color}`}>{value}</p>
                </div>
              ))}
            </div>

            {/* Monthly Trend */}
            {data.monthlyTrend && data.monthlyTrend.length > 0 && (
              <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Monthly Activity Trend</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={data.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(124,58,237,0.3)", borderRadius: 8, color: "#e2e8f0" }} />
                    <Legend wrapperStyle={{ fontSize: 11, color: "#64748b" }} />
                    <Line type="monotone" dataKey="predictions" name="Predictions" stroke="#7c3aed" strokeWidth={2} dot={{ fill: "#7c3aed", r: 3 }} />
                    <Line type="monotone" dataKey="subsidizedCount" name="Subsidized" stroke="#34d399" strokeWidth={2} dot={{ fill: "#34d399", r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Risk Pie */}
              {riskPieData.length > 0 && (
                <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                  <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Risk Distribution</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={riskPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                        {riskPieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(124,58,237,0.3)", borderRadius: 8, color: "#e2e8f0" }} />
                      <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Monthly Predictions Bar */}
              {data.monthlyTrend && data.monthlyTrend.length > 0 && (
                <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                  <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Predictions by Month</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data.monthlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(124,58,237,0.3)", borderRadius: 8, color: "#e2e8f0" }} />
                      <Bar dataKey="predictions" name="Predictions" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {data.totalPredictions === 0 && (
              <div className="p-12 rounded-2xl border border-primary/10 bg-card/30 text-center">
                <BarChart2 className="w-12 h-12 text-primary/20 mx-auto mb-4" />
                <p className="text-muted-foreground">No predictions recorded yet across the platform.</p>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </AdminLayout>
  );
}
