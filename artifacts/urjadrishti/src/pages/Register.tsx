import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useRegister } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Zap, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  meterId: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { login, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", meterId: "" },
  });

  if (isAuthenticated) {
    setLocation("/dashboard");
    return null;
  }

  const onSubmit = (data: FormData) => {
    registerMutation.mutate(
      { data: { ...data, meterId: data.meterId || undefined } },
      {
        onSuccess: (res) => {
          login(res.token, res.user);
          setLocation("/dashboard");
        },
        onError: (err: unknown) => {
          const msg = (err as { data?: { error?: string } })?.data?.error ?? "Registration failed";
          toast({ title: "Registration failed", description: msg, variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <Zap className="w-7 h-7 text-primary drop-shadow-[0_0_10px_hsl(var(--primary))]" />
            <span className="text-2xl font-black text-primary tracking-wider">UrjaDrishti</span>
          </div>
          <p className="text-muted-foreground text-sm">Create your free energy intelligence account</p>
        </div>

        <div className="p-8 rounded-2xl border border-primary/20 bg-card/60 backdrop-blur-md shadow-[0_0_30px_rgba(0,212,255,0.05)]">
          <h1 className="text-xl font-bold mb-6 text-foreground">Create Account</h1>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground uppercase tracking-wider">Full Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Your Name" data-testid="input-name" className="bg-muted/30 border-primary/20 focus:border-primary/60" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground uppercase tracking-wider">Email</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" placeholder="your@email.com" data-testid="input-email" className="bg-muted/30 border-primary/20 focus:border-primary/60" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground uppercase tracking-wider">Password</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" placeholder="Min 6 characters" data-testid="input-password" className="bg-muted/30 border-primary/20 focus:border-primary/60" />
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
                    <FormLabel className="text-sm text-muted-foreground uppercase tracking-wider">Meter ID (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g. HES-2026-0001" data-testid="input-meter-id" className="bg-muted/30 border-primary/20 focus:border-primary/60" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={registerMutation.isPending}
                data-testid="button-submit-register"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_16px_rgba(0,212,255,0.4)] font-semibold"
              >
                {registerMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating Account...</>
                ) : "Create Account"}
              </Button>
            </form>
          </Form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline" data-testid="link-to-login">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          <Link href="/" className="hover:text-foreground transition-colors">Back to Home</Link>
        </p>
      </div>
    </div>
  );
}
