import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSimulateEvent, useGetEvents, getGetEventsQueryKey } from "@workspace/api-client-react";
import type { EventSimulation } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import UserLayout from "@/components/layout/UserLayout";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Loader2, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";

const schema = z.object({
  eventType: z.enum(["festival", "party", "guests", "renovation", "other"]),
  durationDays: z.coerce.number().min(1).max(30),
  guestCount: z.coerce.number().min(0).optional(),
  extraAppliances: z.coerce.number().min(0).optional(),
  currentUnits: z.coerce.number().min(0),
  averageConsumption: z.coerce.number().min(1),
  description: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const EVENT_LABELS: Record<string, string> = {
  festival: "Festival / Celebration",
  party: "Party",
  guests: "Extended Guests",
  renovation: "Renovation / Construction",
  other: "Other Event",
};

export default function Events() {
  const queryClient = useQueryClient();
  const [result, setResult] = useState<EventSimulation | null>(null);
  const simulate = useSimulateEvent();
  const { data: events, isLoading: eventsLoading } = useGetEvents();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { eventType: "festival", durationDays: 3, guestCount: 10, extraAppliances: 2, currentUnits: 100, averageConsumption: 95, description: "" },
  });

  const onSubmit = (data: FormData) => {
    simulate.mutate(
      { data },
      {
        onSuccess: (res) => {
          setResult(res);
          queryClient.invalidateQueries({ queryKey: getGetEventsQueryKey() });
        },
      }
    );
  };

  const safe = result ? result.projectedTotalUnits <= 200 : null;

  return (
    <UserLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-foreground mb-1">Event Planner</h1>
          <p className="text-muted-foreground text-sm">Simulate upcoming events to predict their impact on your electricity bill and subsidy</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="p-6 rounded-2xl border border-primary/20 bg-card/60 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-foreground">Event Details</h2>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="eventType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Event Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/30 border-primary/20" data-testid="select-event-type">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(EVENT_LABELS).map(([v, l]) => (
                            <SelectItem key={v} value={v}>{l}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-3">
                  <FormField control={form.control} name="durationDays" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Duration (Days)</FormLabel>
                      <FormControl><Input {...field} type="number" data-testid="input-duration-days" className="bg-muted/30 border-primary/20" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="guestCount" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Guest Count</FormLabel>
                      <FormControl><Input {...field} type="number" data-testid="input-guest-count" className="bg-muted/30 border-primary/20" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FormField control={form.control} name="currentUnits" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Current Units Used</FormLabel>
                      <FormControl><Input {...field} type="number" data-testid="input-current-units" className="bg-muted/30 border-primary/20" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="averageConsumption" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Avg Consumption</FormLabel>
                      <FormControl><Input {...field} type="number" data-testid="input-avg-consumption" className="bg-muted/30 border-primary/20" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="extraAppliances" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Extra Appliances Added</FormLabel>
                    <FormControl><Input {...field} type="number" data-testid="input-extra-appliances" className="bg-muted/30 border-primary/20" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">Description (Optional)</FormLabel>
                    <FormControl><Input {...field} placeholder="Diwali celebration..." data-testid="input-description" className="bg-muted/30 border-primary/20" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <Button type="submit" disabled={simulate.isPending} data-testid="button-simulate" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_16px_rgba(0,212,255,0.4)] font-bold">
                  {simulate.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Simulating...</> : <><TrendingUp className="w-4 h-4 mr-2" /> Simulate Impact</>}
                </Button>
              </form>
            </Form>
          </div>

          {/* Results */}
          <div className="space-y-4">
            {result ? (
              <>
                <div className={`p-5 rounded-xl border ${safe ? "border-emerald-400/30 bg-emerald-400/5" : "border-red-400/30 bg-red-400/5"}`}>
                  <div className="flex items-center gap-2 mb-3">
                    {safe ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <AlertTriangle className="w-5 h-5 text-red-400" />}
                    <span className={`font-bold text-sm uppercase tracking-wider ${safe ? "text-emerald-400" : "text-red-400"}`}>
                      {safe ? "Subsidy Safe" : "Subsidy at Risk"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{result.subsidyImpact}</p>
                  <p className="text-xs text-muted-foreground mt-2 italic">{result.recommendation}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Base Units", value: `${result.baseUnits.toFixed(0)} kWh`, accent: "border-primary/20" },
                    { label: "Extra Units", value: `+${result.extraUnits.toFixed(0)} kWh`, accent: "border-amber-400/20" },
                    { label: "Projected Total", value: `${result.projectedTotalUnits.toFixed(0)} kWh`, accent: safe ? "border-emerald-400/20" : "border-red-400/20" },
                    { label: "Bill Increase", value: `₹${(result.billIncrease ?? 0).toFixed(0)}`, accent: "border-orange-400/20" },
                  ].map(({ label, value, accent }) => (
                    <div key={label} className={`p-4 rounded-xl border bg-card/60 ${accent}`}>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
                      <p className="text-xl font-black text-foreground font-mono">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl border border-primary/20 bg-card/60 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Projected Bill</p>
                    <p className={`text-2xl font-black ${(result.projectedBill ?? 0) > 0 ? "text-red-400" : "text-emerald-400"}`}>
                      ₹{(result.projectedBill ?? 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Risk Level</p>
                    <span className={`px-3 py-1 rounded text-sm font-bold uppercase ${result.riskLevel === "safe" ? "bg-emerald-400/10 text-emerald-400" : result.riskLevel === "warning" ? "bg-amber-400/10 text-amber-400" : "bg-red-400/10 text-red-400"}`}>
                      {result.riskLevel.replace("_", " ")}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full min-h-48 flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-primary/10 bg-card/30">
                <Calendar className="w-10 h-10 text-primary/30 mb-3" />
                <p className="text-muted-foreground text-sm">Fill in your event details and simulate the energy impact before it happens</p>
              </div>
            )}

            {/* History */}
            {eventsLoading && <Skeleton className="h-32 rounded-xl" />}
            {!eventsLoading && events && events.length > 0 && (
              <div className="p-4 rounded-xl border border-primary/15 bg-card/40">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Past Simulations</p>
                <div className="space-y-2">
                  {events.slice(0, 4).map((e) => (
                    <div key={e.id} data-testid={`row-event-${e.id}`} className="flex items-center justify-between text-sm py-2 border-b border-primary/5 last:border-0">
                      <div>
                        <span className="font-medium">{EVENT_LABELS[e.eventType] || e.eventType}</span>
                        <span className="text-muted-foreground text-xs ml-2">· {e.durationDays}d</span>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs px-2 py-0.5 rounded font-bold ${e.riskLevel === "safe" ? "bg-emerald-400/10 text-emerald-400" : "bg-red-400/10 text-red-400"}`}>
                          {e.projectedTotalUnits.toFixed(0)} units
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
