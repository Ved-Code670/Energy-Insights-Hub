import { useGetMlInsights } from "@workspace/api-client-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Brain } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from "recharts";

const IMPORTANCE_COLORS = ["#00d4ff", "#7c3aed", "#34d399", "#fbbf24", "#f87171", "#fb923c", "#60a5fa", "#c084fc"];

export default function AdminMlInsights() {
  const { data, isLoading } = useGetMlInsights();

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">ML Insights</h1>
          <p className="text-muted-foreground text-sm">Random Forest model performance metrics and feature analysis</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Model Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Model Accuracy", value: `${(data.modelAccuracy * 100).toFixed(1)}%`, color: "text-primary", border: "border-primary/20" },
                { label: "MAE", value: data.mae.toFixed(2), sub: "Mean Absolute Error (kWh)", color: "text-amber-400", border: "border-amber-400/20" },
                { label: "R² Score", value: data.r2Score.toFixed(4), sub: "Model fit quality", color: "text-emerald-400", border: "border-emerald-400/20" },
                { label: "Training Size", value: data.datasetSize.toLocaleString(), sub: "records", color: "text-secondary", border: "border-secondary/20" },
              ].map(({ label, value, sub, color, border }) => (
                <div key={label} className={`p-5 rounded-xl border bg-card/60 ${border}`} data-testid={`stat-ml-${label.toLowerCase().replace(/\s+/g, "-")}`}>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{label}</p>
                  <p className={`text-2xl font-black ${color}`}>{value}</p>
                  {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
                </div>
              ))}
            </div>

            {/* Feature Importance */}
            {data.featureImportance && data.featureImportance.length > 0 && (
              <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                <div className="flex items-center gap-2 mb-4">
                  <Brain className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Feature Importance</h3>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data.featureImportance} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                    <YAxis dataKey="feature" type="category" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} width={140} />
                    <Tooltip
                      contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, color: "#e2e8f0" }}
                      formatter={(v: number) => [`${(v * 100).toFixed(2)}%`, "Importance"]}
                    />
                    <Bar dataKey="importance" name="Importance" radius={[0, 4, 4, 0]}>
                      {data.featureImportance.map((_, i) => <Cell key={i} fill={IMPORTANCE_COLORS[i % IMPORTANCE_COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Sample Predictions */}
            {data.samplePredictions && data.samplePredictions.length > 0 && (
              <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                <h3 className="text-sm font-bold mb-4 text-foreground uppercase tracking-wider">Sample Prediction Accuracy</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-primary/10">
                        {["#", "Actual (kWh)", "Predicted (kWh)", "Error (kWh)", "Accuracy"].map((h) => (
                          <th key={h} className="text-left text-xs text-muted-foreground uppercase tracking-wider pb-3 pr-4">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-primary/5">
                      {data.samplePredictions.slice(0, 10).map((p, i) => {
                        const accuracyPct = p.actual > 0 ? Math.max(0, 100 - (Math.abs(p.error) / p.actual) * 100) : 100;
                        return (
                          <tr key={i} data-testid={`row-sample-${i}`} className="hover:bg-primary/5 transition-colors">
                            <td className="py-2.5 pr-4 text-muted-foreground text-xs">{i + 1}</td>
                            <td className="py-2.5 pr-4 font-mono">{p.actual.toFixed(1)}</td>
                            <td className="py-2.5 pr-4 font-mono text-primary">{p.predicted.toFixed(1)}</td>
                            <td className={`py-2.5 pr-4 font-mono ${Math.abs(p.error) < 10 ? "text-emerald-400" : Math.abs(p.error) < 25 ? "text-amber-400" : "text-red-400"}`}>
                              {p.error > 0 ? "+" : ""}{p.error.toFixed(1)}
                            </td>
                            <td className="py-2.5">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 rounded-full bg-muted/30">
                                  <div
                                    className={`h-full rounded-full ${accuracyPct >= 90 ? "bg-emerald-400" : accuracyPct >= 75 ? "bg-amber-400" : "bg-red-400"}`}
                                    style={{ width: `${accuracyPct}%` }}
                                  />
                                </div>
                                <span className="text-xs text-muted-foreground font-mono w-10">{accuracyPct.toFixed(0)}%</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </AdminLayout>
  );
}
