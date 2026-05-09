import { useAdminGetFraudDetection } from "@workspace/api-client-react";
import type { FraudAlert } from "@workspace/api-client-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, AlertTriangle, CheckCircle, Clock } from "lucide-react";

const severityConfig = {
  high: { color: "text-red-400", bg: "bg-red-400/10", border: "border-red-400/30", glow: "shadow-[0_0_12px_rgba(248,113,113,0.2)]", icon: AlertTriangle },
  medium: { color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/30", glow: "", icon: AlertTriangle },
  low: { color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/30", glow: "", icon: Shield },
};

export default function AdminFraud() {
  const { data, isLoading } = useAdminGetFraudDetection();

  const alerts: FraudAlert[] = data ?? [];
  const byLevel = {
    high: alerts.filter((a) => a.severity === "high").length,
    medium: alerts.filter((a) => a.severity === "medium").length,
    low: alerts.filter((a) => a.severity === "low").length,
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">Fraud Detection</h1>
          <p className="text-muted-foreground text-sm">AI-flagged anomalies and suspicious consumption patterns</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : data ? (
          <>
            {/* Summary */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: "High Severity", value: byLevel.high, ...severityConfig.high },
                { label: "Medium Severity", value: byLevel.medium, ...severityConfig.medium },
                { label: "Low Severity", value: byLevel.low, ...severityConfig.low },
              ].map(({ label, value, color, bg, border }) => (
                <div key={label} className={`p-5 rounded-xl border ${border} ${bg} text-center`}>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{label}</p>
                  <p className={`text-3xl font-black ${color}`}>{value}</p>
                </div>
              ))}
            </div>

            {alerts.length === 0 ? (
              <div className="p-12 rounded-2xl border border-primary/10 bg-card/30 text-center">
                <CheckCircle className="w-12 h-12 text-emerald-400/30 mx-auto mb-4" />
                <p className="text-muted-foreground">No fraud alerts detected. All consumption patterns appear normal.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {alerts
                  .slice()
                  .sort((a, b) => {
                    const order = { high: 0, medium: 1, low: 2 };
                    return (order[a.severity as keyof typeof order] || 2) - (order[b.severity as keyof typeof order] || 2);
                  })
                  .map((alert: FraudAlert, idx: number) => {
                    const cfg = severityConfig[alert.severity as keyof typeof severityConfig] || severityConfig.low;
                    const Icon = cfg.icon;
                    return (
                      <div
                        key={idx}
                        data-testid={`card-fraud-${idx}`}
                        className={`p-5 rounded-xl border ${cfg.border} ${cfg.bg} ${cfg.glow} transition-all`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.bg} border ${cfg.border}`}>
                            <Icon className={`w-5 h-5 ${cfg.color}`} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1">
                              <p className="font-bold text-foreground">{alert.userName}</p>
                              <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${cfg.bg} ${cfg.color}`}>
                                {alert.severity}
                              </span>
                              <span className="px-2 py-0.5 rounded text-xs bg-muted/30 text-muted-foreground uppercase">
                                {alert.alertType.replace("_", " ")}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">{alert.description}</p>
                          </div>
                          <div className="text-right text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(alert.detectedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </>
        ) : null}
      </div>
    </AdminLayout>
  );
}
