import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  Zap, Users, BarChart2, AlertTriangle, TrendingDown, Shield, Brain, LayoutDashboard, LogOut, User
} from "lucide-react";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Overview" },
  { href: "/admin/users", icon: Users, label: "User Management" },
  { href: "/admin/analytics", icon: BarChart2, label: "Consumption Analytics" },
  { href: "/admin/high-risk", icon: AlertTriangle, label: "High-Risk Consumers" },
  { href: "/admin/subsidy-loss", icon: TrendingDown, label: "Subsidy Loss Patterns" },
  { href: "/admin/fraud", icon: Shield, label: "Fraud Detection" },
  { href: "/admin/ml-insights", icon: Brain, label: "ML Insights" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="w-64 flex-shrink-0 flex flex-col border-r border-secondary/30 bg-card/40 backdrop-blur-md">
        <div className="px-6 py-5 border-b border-secondary/30">
          <Link href="/admin" className="flex items-center gap-2 group">
            <Zap className="w-6 h-6 text-secondary group-hover:drop-shadow-[0_0_8px_hsl(var(--secondary))] transition-all" />
            <div>
              <span className="font-bold text-base text-secondary tracking-wider">UrjaDrishti</span>
              <p className="text-[10px] text-secondary/60 uppercase tracking-widest">Admin Console</p>
            </div>
          </Link>
          <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-secondary/20 text-secondary border border-secondary/40">
            ADMIN
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = location === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  active
                    ? "bg-secondary/15 text-secondary border border-secondary/30 shadow-[0_0_12px_rgba(124,58,237,0.15)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
                data-testid={`admin-nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? "text-secondary" : "text-muted-foreground group-hover:text-foreground"}`} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-secondary/30">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-secondary/20 border border-secondary/40 flex items-center justify-center">
              <User className="w-4 h-4 text-secondary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            data-testid="button-admin-logout"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="min-h-full p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
