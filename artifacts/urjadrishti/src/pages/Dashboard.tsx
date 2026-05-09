import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreatePrediction, getGetPredictionsQueryKey, getGetAnalyticsDashboardQueryKey } from "@workspace/api-client-react";
import type { PredictionResult } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import UserLayout from "@/components/layout/UserLayout";
import { Zap, Shield, AlertTriangle, TrendingUp, Brain, Loader2, Activity } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const schema = z.object({
  prevReading: z.coerce.number().min(0, "Required"),
  presentReading: z.coerce.number().min(0, "Required"),
  averageConsumption: z.coerce.number().min(1, "Required"),
  meterId: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const riskConfig = {
  safe: { label: "SAFE", color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/30", glow: "shadow-[0_0_16px_rgba(52,211,153,0.3)]" },
  warning: { label: "WARNING", color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/30", glow: "shadow-[0_0_16px_rgba(251,191,36,0.3)]" },
  critical: { label: "CRITICAL", color: "text-orange-400", bg: "bg-orange-400/10", border: "border-orange-400/30", glow: "shadow-[0_0_16px_rgba(251,146,60,0.3)] animate-pulse" },
  subsidy_lost: { label: "SUBSIDY LOST", color: "text-red-400", bg: "bg-red-400/10", border: "border-red-400/30", glow: "shadow-[0_0_20px_rgba(248,113,113,0.4)] animate-pulse" },
};

function SubsidyCliffBar({ units, entitlement }: { units: number; entitlement: number }) {
  const cliffAt = 200;
  const pct = Math.min((units / cliffAt) * 100, 100);
  const entPct = Math.min((entitlement / cliffAt) * 100, 100);
  const lost = units > cliffAt;

  return (
    <div className="mt-4">
      <div className="flex justify-between text-xs text-muted-foreground mb-2">
        <span>0 units</span>
        <span className="text-amber-400">Entitlement: {entitlement.toFixed(0)}</span>
        <span className="text-red-400 font-bold">CLIFF: 200</span>
      </div>
      <div className="relative h-4 rounded-full bg-muted/30 overflow-hidden border border-primary/10">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${lost ? "bg-red-500" : pct > 90 ? "bg-orange-500" : pct > 70 ? "bg-amber-500" : "bg-emerald-500"} shadow-[0_0_8px_currentColor]`}
          style={{ width: `${pct}%` }}
        />
        <div className="absolute top-0 h-full border-l-2 border-amber-400/60 border-dashed" style={{ left: `${entPct}%` }} />
        <div className="absolute top-0 h-full border-l-2 border-red-500" style={{ left: "100%" }} />
      </div>
      <div className="flex justify-between text-xs mt-1">
        <span className={lost ? "text-red-400 font-bold" : "text-muted-foreground"}>
          {units.toFixed(0)} units used
        </span>
        {lost ? (
          <span className="text-red-400 font-bold animate-pulse">SUBSIDY CLIFF CROSSED</span>
        ) : (
          <span className="text-emerald-400">{(cliffAt - units).toFixed(0)} safe units remaining</span>
        )}
      </div>
    </div>
  );
}

function MetricCard({ label, value, sub, icon: Icon, accent }: { label: string; value: string; sub?: string; icon: React.ElementType; accent: string }) {
  return (
    <div className={`p-5 rounded-xl border bg-card/60 backdrop-blur-sm ${accent}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </div>
      <p className="text-2xl font-black text-foreground">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [result, setResult] = useState<(PredictionResult & { id?: number }) | null>(null);
  const prediction = useCreatePrediction();
  const { user } = useAuth();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      prevReading: undefined,
      presentReading: undefined,
      averageConsumption: undefined,
      meterId: user?.meterId ?? "",
    },
  });

  const onSubmit = (data: FormData) => {
    prediction.mutate(
      { data: { prevReading: data.prevReading, presentReading: data.presentReading, averageConsumption: data.averageConsumption, meterId: data.meterId || undefined } },
      {
        onSuccess: (res) => {
          setResult(res);
          queryClient.invalidateQueries({ queryKey: getGetPredictionsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAnalyticsDashboardQueryKey() });
        },
      }
    );
  };

  const risk = result ? riskConfig[result.riskLevel as keyof typeof riskConfig] : null;

  return (
    <UserLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">Prediction Dashboard</h1>
          <p className="text-muted-foreground text-sm">Enter your meter readings to get an instant AI-powered bill prediction</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="p-6 rounded-2xl border border-primary/20 bg-card/60 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-foreground">Meter Readings</h2>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="prevReading"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Previous Reading (kWh)</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" placeholder="e.g. 10910" data-testid="input-prev-reading" className="bg-muted/30 border-primary/20 focus:border-primary/60 font-mono text-lg" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="presentReading"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Present Reading (kWh)</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" placeholder="e.g. 11164" data-testid="input-present-reading" className="bg-muted/30 border-primary/20 focus:border-primary/60 font-mono text-lg" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="averageConsumption"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Average Monthly Consumption</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" placeholder="e.g. 95" data-testid="input-avg-consumption" className="bg-muted/30 border-primary/20 focus:border-primary/60 font-mono text-lg" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="meterId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Meter ID (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="HES-2026-XXXX" data-testid="input-meter-id" className="bg-muted/30 border-primary/20 focus:border-primary/60 font-mono" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  disabled={prediction.isPending}
                  data-testid="button-predict"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_16px_rgba(0,212,255,0.4)] font-bold py-3 text-base"
                >
                  {prediction.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</>
                  ) : (
                    <><Zap className="w-4 h-4 mr-2" /> Run Prediction</>
                  )}
                </Button>
              </form>
            </Form>
          </div>

          {/* Results */}
          <div className="space-y-4">
            {prediction.isPending && (
              <div className="space-y-4">
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
              </div>
            )}

            {result && risk && (
              <>
                {/* Risk Banner */}
                <div className={`p-4 rounded-xl border ${risk.bg} ${risk.border} ${risk.glow}`}>
                  <div className="flex items-center gap-3">
                    <AlertTriangle className={`w-5 h-5 ${risk.color}`} />
                    <div>
                      <p className={`font-black text-sm uppercase tracking-widest ${risk.color}`}>{risk.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{result.billingSummary}</p>
                    </div>
                  </div>
                </div>

                {/* Metric Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <MetricCard label="Units Consumed" value={`${result.unitsConsumed.toFixed(0)}`} sub="kWh this month" icon={Activity} accent="border-primary/20" />
                  <MetricCard label="Net Payable" value={`₹${result.netPayable.toFixed(2)}`} sub={result.isSubsidized ? "Fully subsidized" : "No subsidy"} icon={TrendingUp} accent={result.isSubsidized ? "border-emerald-400/20" : "border-red-400/20"} />
                  <MetricCard label="Subsidy Amount" value={`₹${result.subsidyAmount.toFixed(2)}`} sub={result.isSubsidized ? "Gruha Jyothi applied" : "Not eligible"} icon={Shield} accent="border-secondary/20" />
                  <MetricCard label="ML Forecast" value={`${result.mlPredictedUnits.toFixed(0)} units`} sub="AI predicted usage" icon={Brain} accent="border-primary/20" />
                </div>

                {/* Bill Breakdown */}
                <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                  <h3 className="text-sm font-bold mb-3 text-foreground uppercase tracking-wider">Bill Breakdown</h3>
                  <div className="space-y-2 text-sm">
                    {[
                      { label: "Energy Charges", value: `₹${result.energyCharges.toFixed(2)}` },
                      { label: "Fixed Charges", value: `₹${result.fixedCharges.toFixed(2)}` },
                      { label: "Tax (9%)", value: `₹${result.taxAmount.toFixed(2)}` },
                      { label: "FPPCA", value: `₹${result.fppca.toFixed(2)}` },
                      ...(result.subsidyAmount > 0 ? [{ label: "Subsidy Deduction", value: `-₹${result.subsidyAmount.toFixed(2)}` }] : []),
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between text-muted-foreground">
                        <span>{label}</span>
                        <span className="font-mono text-foreground">{value}</span>
                      </div>
                    ))}
                    <div className="border-t border-primary/20 pt-2 flex justify-between font-bold text-foreground">
                      <span>Net Payable</span>
                      <span className="font-mono text-primary">₹{result.netPayable.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Subsidy Cliff Bar */}
                <div className="p-5 rounded-xl border border-primary/20 bg-card/60">
                  <h3 className="text-sm font-bold mb-1 text-foreground uppercase tracking-wider">Subsidy Cliff Meter</h3>
                  <SubsidyCliffBar units={result.unitsConsumed} entitlement={result.entitlement} />
                </div>
              </>
            )}

            {!result && !prediction.isPending && (
              <div className="h-full min-h-48 flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-primary/10 bg-card/30">
                <Zap className="w-10 h-10 text-primary/30 mb-3" />
                <p className="text-muted-foreground text-sm">Enter your meter readings and click Predict to see your instant bill analysis</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
