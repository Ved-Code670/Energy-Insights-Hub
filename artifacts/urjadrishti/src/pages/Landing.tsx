import { Link } from "wouter";
import { Zap, Shield, Brain, TrendingUp, ArrowRight, Activity } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useRef } from "react";

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let animId: number;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: { x: number; y: number; vx: number; vy: number; life: number; size: number; hue: number }[] = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        life: Math.random(),
        size: Math.random() * 2 + 0.5,
        hue: Math.random() > 0.5 ? 191 : 262,
      });
    }

    const draw = () => {
      ctx.fillStyle = "rgba(5, 8, 20, 0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life += 0.003;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        const alpha = (Math.sin(p.life * Math.PI * 2) * 0.3 + 0.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, 60%, ${alpha})`;
        ctx.fill();
        ctx.shadowBlur = 6;
        ctx.shadowColor = `hsl(${p.hue}, 100%, 60%)`;
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 212, 255, ${0.08 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

const features = [
  { icon: Brain, title: "AI-Powered Prediction", desc: "Random Forest ML model trained on 1,000 real HESCOM billing records predicts your consumption with high accuracy." },
  { icon: Shield, title: "Gruha Jyothi Guard", desc: "Real-time subsidy eligibility tracking with dramatic cliff warnings when you're near the 200-unit threshold." },
  { icon: Zap, title: "HESCOM Billing Engine", desc: "Exact 2026 Karnataka billing rules — energy charges, fixed charges, taxes, FPPCA, and subsidy logic built in." },
  { icon: TrendingUp, title: "Consumption Analytics", desc: "Track your usage trend, risk distribution, and monthly bill forecasts with interactive charts." },
];

export default function Landing() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <ParticleCanvas />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-primary/10">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary drop-shadow-[0_0_8px_hsl(var(--primary))]" />
          <span className="font-bold text-primary tracking-wider">UrjaDrishti</span>
          <span className="text-xs text-muted-foreground hidden sm:inline">AI Energy Auditor</span>
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link href={isAdmin ? "/admin" : "/dashboard"}>
              <button className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-[0_0_16px_rgba(0,212,255,0.4)]" data-testid="link-go-to-app">
                Go to App
              </button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <button className="px-4 py-2 rounded-lg border border-primary/30 text-primary text-sm font-medium hover:bg-primary/10 transition-colors" data-testid="link-login">Login</button>
              </Link>
              <Link href="/register">
                <button className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-[0_0_16px_rgba(0,212,255,0.4)]" data-testid="link-register">Register</button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-4 py-24 sm:py-36">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-xs text-primary uppercase tracking-widest mb-6">
          <Activity className="w-3 h-3" />
          Karnataka HESCOM · Gruha Jyothi Scheme 2026
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight max-w-4xl mb-6">
          <span className="text-foreground">AI-Powered</span>{" "}
          <span className="text-primary drop-shadow-[0_0_20px_rgba(0,212,255,0.6)]">Energy Intelligence</span>
          <br />
          <span className="text-foreground">for Every Consumer</span>
        </h1>

        <p className="text-lg text-muted-foreground max-w-2xl mb-10 leading-relaxed">
          Predict your electricity bill, guard your subsidy eligibility, and audit your appliances — 
          powered by ML trained on 1,000 real HESCOM billing records.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link href="/register">
            <button className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:bg-primary/90 transition-all shadow-[0_0_24px_rgba(0,212,255,0.5)] hover:shadow-[0_0_32px_rgba(0,212,255,0.7)]" data-testid="button-get-started">
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
          <Link href="/login">
            <button className="flex items-center gap-2 px-8 py-3.5 rounded-xl border border-primary/30 text-foreground font-semibold text-base hover:bg-primary/5 transition-colors" data-testid="button-sign-in">
              Sign In
            </button>
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 sm:gap-16">
          {[
            { value: "1,000+", label: "Training Records" },
            { value: "2026", label: "HESCOM Billing Rules" },
            { value: "200", label: "Unit Subsidy Cliff" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-2xl sm:text-3xl font-black text-primary">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-foreground mb-12">
            What <span className="text-primary">UrjaDrishti</span> Does
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="p-6 rounded-2xl border border-primary/20 bg-card/50 backdrop-blur-sm hover:border-primary/40 hover:shadow-[0_0_20px_rgba(0,212,255,0.1)] transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-bold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Credentials Banner */}
      <section className="relative z-10 px-6 pb-16">
        <div className="max-w-2xl mx-auto p-6 rounded-2xl border border-secondary/30 bg-secondary/5 text-center">
          <p className="text-sm font-semibold text-secondary mb-2">Demo Credentials</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">User Account</p>
              <p className="font-mono text-foreground">priya.sharma@gmail.com</p>
              <p className="font-mono text-muted-foreground">user2026</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Admin Account</p>
              <p className="font-mono text-foreground">admin@urjadrishti.gov.in</p>
              <p className="font-mono text-muted-foreground">admin2026</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
