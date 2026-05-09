import { Link } from "wouter";
import { useAdminGetUser, getAdminGetUserQueryKey } from "@workspace/api-client-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, User, Shield, CheckCircle, XCircle, Activity } from "lucide-react";

interface Props { id: number; }

export default function AdminUserDetail({ id }: Props) {
  const { data, isLoading } = useAdminGetUser(id, { query: { enabled: !!id, queryKey: getAdminGetUserQueryKey(id) } });

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <Link href="/admin/users">
          <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors" data-testid="button-back-to-users">
            <ArrowLeft className="w-4 h-4" /> Back to Users
          </button>
        </Link>

        {isLoading && <div className="space-y-4"><Skeleton className="h-32 rounded-xl" /><Skeleton className="h-64 rounded-xl" /></div>}

        {!isLoading && data && (
          <>
            {/* User Header */}
            <div className="p-6 rounded-2xl border border-secondary/20 bg-card/60 backdrop-blur-sm mb-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-secondary/20 border border-secondary/40 flex items-center justify-center flex-shrink-0">
                  <User className="w-7 h-7 text-secondary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-xl font-black text-foreground">{data.user.name}</h1>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${data.user.role === "admin" ? "bg-secondary/20 text-secondary" : "bg-muted text-muted-foreground"}`}>
                      {data.user.role}
                    </span>
                    {data.user.isActive ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-emerald-400/10 text-emerald-400">
                        <CheckCircle className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-red-400/10 text-red-400">
                        <XCircle className="w-3 h-3" /> Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-muted-foreground text-sm">{data.user.email}</p>
                  {data.user.meterId && <p className="text-xs text-primary font-mono mt-1">{data.user.meterId}</p>}
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Member Since</p>
                  <p className="text-sm font-medium">{new Date(data.user.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            {/* Analytics */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: "Total Predictions", value: data.analytics.totalPredictions, color: "text-primary" },
                { label: "Total Subsidy Saved", value: `₹${data.analytics.totalSubsidySaved.toFixed(0)}`, color: "text-emerald-400" },
                { label: "Avg Units", value: `${data.analytics.avgUnitsConsumed.toFixed(0)} kWh`, color: "text-amber-400" },
              ].map(({ label, value, color }) => (
                <div key={label} className="p-4 rounded-xl border border-primary/15 bg-card/50 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
                  <p className={`text-2xl font-black ${color}`}>{value}</p>
                </div>
              ))}
            </div>

            {/* Prediction History */}
            {data.predictions.length > 0 ? (
              <div className="p-5 rounded-xl border border-secondary/20 bg-card/60">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-4 h-4 text-secondary" />
                  <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Prediction History</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-secondary/10">
                        {["Date", "Units", "Subsidy", "Net Payable", "Risk"].map((h) => (
                          <th key={h} className="text-left text-xs text-muted-foreground uppercase tracking-wider pb-3 pr-4">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary/5">
                      {data.predictions.map((p) => (
                        <tr key={p.id} data-testid={`row-prediction-${p.id}`} className="hover:bg-secondary/5 transition-colors">
                          <td className="py-3 pr-4 text-muted-foreground text-xs">{new Date(p.createdAt).toLocaleDateString()}</td>
                          <td className="py-3 pr-4 font-mono">{p.unitsConsumed.toFixed(0)}</td>
                          <td className="py-3 pr-4">
                            {p.isSubsidized ? <span className="text-emerald-400 font-semibold">₹{p.subsidyAmount.toFixed(0)}</span> : <span className="text-red-400">None</span>}
                          </td>
                          <td className="py-3 pr-4 font-mono">₹{p.netPayable.toFixed(2)}</td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${p.riskLevel === "safe" ? "bg-emerald-400/10 text-emerald-400" : p.riskLevel === "warning" ? "bg-amber-400/10 text-amber-400" : "bg-red-400/10 text-red-400"}`}>
                              {p.riskLevel.replace("_", " ")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-xl border border-secondary/10 bg-card/30 text-center">
                <Shield className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">No predictions recorded for this user yet</p>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
