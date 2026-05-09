import { useAdminGetHighRisk } from "@workspace/api-client-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, User, CheckCircle } from "lucide-react";

const riskConfig = {
  safe: { label: "Safe", color: "text-emerald-400", bg: "bg-emerald-400/10" },
  warning: { label: "Warning", color: "text-amber-400", bg: "bg-amber-400/10" },
  critical: { label: "Critical", color: "text-orange-400", bg: "bg-orange-400/10" },
  subsidy_lost: { label: "Subsidy Lost", color: "text-red-400", bg: "bg-red-400/10" },
};

export default function AdminHighRisk() {
  const { data, isLoading } = useAdminGetHighRisk();

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">High-Risk Consumers</h1>
          <p className="text-muted-foreground text-sm">Users approaching or past the Gruha Jyothi subsidy cliff</p>
        </div>

        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        ) : data && data.length > 0 ? (
          <div className="space-y-3">
            {data.map((u) => {
              const risk = riskConfig[u.riskLevel as keyof typeof riskConfig] || riskConfig.warning;
              return (
                <div
                  key={u.userId}
                  data-testid={`card-high-risk-${u.userId}`}
                  className="p-5 rounded-xl border border-red-400/20 bg-card/60 backdrop-blur-sm hover:border-red-400/40 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-red-400/10 border border-red-400/30 flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-red-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <p className="font-bold text-foreground">{u.userName}</p>
                        <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${risk.bg} ${risk.color}`}>
                          {risk.label}
                        </span>
                        {u.subsidyLossRisk && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold uppercase bg-red-500/20 text-red-400 animate-pulse">
                            SUBSIDY LOSS RISK
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{u.email} · {u.meterId || "No Meter ID"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Avg Usage</p>
                      <p className="font-mono text-xl font-black text-amber-400">{u.avgUnits.toFixed(0)}</p>
                      <p className="text-xs text-muted-foreground">kWh/month</p>
                    </div>
                    {u.lastPrediction && (
                      <div className="text-right text-xs text-muted-foreground">
                        <p className="uppercase tracking-wider">Last Seen</p>
                        <p>{new Date(u.lastPrediction).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 rounded-2xl border border-primary/10 bg-card/30 text-center">
            <CheckCircle className="w-12 h-12 text-emerald-400/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No high-risk consumers detected. All users are within safe consumption limits.</p>
          </div>
        )}

        {!isLoading && data && data.length > 0 && (
          <div className="mt-6 p-4 rounded-xl border border-amber-400/20 bg-amber-400/5">
            <div className="flex items-center gap-2 text-amber-400 text-sm font-medium mb-1">
              <AlertTriangle className="w-4 h-4" />
              {data.length} consumer{data.length > 1 ? "s" : ""} flagged as high-risk
            </div>
            <p className="text-xs text-muted-foreground">These users have average consumption near or above the 200-unit Gruha Jyothi subsidy cliff. Consider outreach to advise on energy-saving measures.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
