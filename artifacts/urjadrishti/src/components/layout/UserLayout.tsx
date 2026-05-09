import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  Zap, LayoutDashboard, Shield, Cpu, Calendar, BarChart2, LogOut, User
} from "lucide-react";
import NotificationBell from "@/components/NotificationBell";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Prediction Dashboard" },
  { href: "/subsidy", icon: Shield, label: "Subsidy Tracker" },
  { href: "/appliances", icon: Cpu, label: "Appliance Auditor" },
  { href: "/events", icon: Calendar, label: "Event Planner" },
  { href: "/analytics", icon: BarChart2, label: "Analytics" },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 flex flex-col border-r border-primary/20 bg-card/40 backdrop-blur-md">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-primary/20">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <Zap className="w-6 h-6 text-primary group-hover:drop-shadow-[0_0_8px_hsl(var(--primary))] transition-all" />
            <div>
              <span className="font-bold text-base text-primary tracking-wider">UrjaDrishti</span>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">AI Energy Auditor</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = location === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  active
                    ? "bg-primary/15 text-primary border border-primary/30 shadow-[0_0_12px_rgba(0,212,255,0.15)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
                data-testid={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Notification Bell */}
        <div className="px-3 pb-2">
          <NotificationBell />
        </div>

        {/* User footer */}
        <div className="px-4 py-4 border-t border-primary/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            data-testid="button-logout"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="min-h-full p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
