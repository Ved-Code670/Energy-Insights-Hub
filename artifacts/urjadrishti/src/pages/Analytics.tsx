import { useGetAnalyticsDashboard, useGetConsumptionTrend } from "@workspace/api-client-react";
import UserLayout from "@/components/layout/UserLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart2, TrendingUp, Shield, AlertTriangle } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend, LineChart, Line, CartesianGrid
} from "recharts";

const RISK_COLORS = { safe: "#34d399", warning: "#fbbf24", critical: "#fb923c", subsidy_lost: "#f87171" };

export default function Analytics() {
  const { data: dashboard, isLoading: dashLoading } = useGetAnalyticsDashboard();
  const { data: trend, isLoading: trendLoading } = useGetConsumptionTrend();

  const riskPieData = dashboard
    ? Object.entries(dashboard.riskDistribution).map(([key, count]) => ({
        name: key.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        value: count,
        color: RISK_COLORS[key as keyof typeof RISK_COLORS],
      })).filter((d) => d.value > 0)
    : [];

  return (
    <UserLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">Analytics</h1>
          <p className="text-muted-foreground text-sm">Visualize your energy consumption trends and billing patterns</p>
        </div>

        {(dashLoading || trendLoading) && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        )}

        {!dashLoading && dashboard && (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Predictions", value: dashboard.totalPredictions, icon: BarChart2, color: "text-primary", border: "border-primary/20" },
                { label: "Avg Units", value: `${dashboard.avgUnitsConsumed.toFixed(0)} kWh`, icon: TrendingUp, color: "text-amber-400", border: "border-amber-400/20" },
                { label: "Subsidy Saved", value: `₹${dashboard.totalSubsidySaved.toFixed(0)}`, icon: Shield, color: "text-emerald-400", border: "border-emerald-400/20" },
                { label: "Avg Bill", value: `₹${dashboard.avgNetPayable.toFixed(0)}`, icon: AlertTriangle, color: "text-red-400", border: "border-red-400/20" },
              ].map(({ label, value, icon: Icon, color, border }) => (
                <div key={label} className={`p-4 rounded-xl border bg-card/60 backdrop-blur-sm ${border}`} data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <p className={`text-2xl font-black ${color}`}>{value}</p>
                </div>
              ))}
            </div>

            {dashboard.totalPredictions === 0 ? (
              <div className="p-12 rounded-2xl border border-primary/10 bg-card/30 text-center">
                <BarChart2 className="w-12 h-12 text-primary/20 mx-auto mb-4" />
                <p className="text-muted-foreground">No data yet. Run your first prediction on the Dashboard to see analytics here.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Consumption Trend */}
                {!trendLoading && trend && trend.length > 0 && (
                  <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                    <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Consumption Trend</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <AreaChart data={trend}>
                        <defs>
                          <linearGradient id="unitsGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                        <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, color: "#e2e8f0" }} />
                        <Area type="monotone" dataKey="units" name="Units (kWh)" stroke="#00d4ff" fill="url(#unitsGrad)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}

                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Subsidy Cliff Graph */}
                  {!trendLoading && trend && trend.length > 0 && (
                    <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                      <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Subsidy vs Bill</h3>
                      <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={trend}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} width={45} />
                          <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, color: "#e2e8f0" }} />
                          <Legend wrapperStyle={{ fontSize: 11, color: "#64748b" }} />
                          <Line type="monotone" dataKey="subsidyAmount" name="Subsidy (₹)" stroke="#34d399" strokeWidth={2} dot={{ fill: "#34d399", r: 3 }} />
                          <Line type="monotone" dataKey="bill" name="Bill (₹)" stroke="#f87171" strokeWidth={2} dot={{ fill: "#f87171", r: 3 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Risk Distribution */}
                  {riskPieData.length > 0 && (
                    <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                      <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Risk Distribution</h3>
                      <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                          <Pie data={riskPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                            {riskPieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                          </Pie>
                          <Tooltip contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, color: "#e2e8f0" }} />
                          <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 rounded-xl border border-emerald-400/20 bg-card/60">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Subsidized Months</p>
                    <p className="text-3xl font-black text-emerald-400">{dashboard.subsidyMonths}</p>
                    <div className="mt-2 h-1.5 rounded-full bg-muted/30">
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{ width: dashboard.totalPredictions > 0 ? `${(dashboard.subsidyMonths / dashboard.totalPredictions) * 100}%` : "0%" }}
                      />
                    </div>
                  </div>
                  <div className="p-5 rounded-xl border border-red-400/20 bg-card/60">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Billed Months</p>
                    <p className="text-3xl font-black text-red-400">{dashboard.nonSubsidyMonths}</p>
                    <div className="mt-2 h-1.5 rounded-full bg-muted/30">
                      <div
                        className="h-full rounded-full bg-red-400"
                        style={{ width: dashboard.totalPredictions > 0 ? `${(dashboard.nonSubsidyMonths / dashboard.totalPredictions) * 100}%` : "0%" }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </UserLayout>
  );
}
