import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  getGetNotificationsQueryKey,
} from "@workspace/api-client-react";
import type { AppNotification } from "@workspace/api-client-react";
import { Bell, X, CheckCheck, AlertTriangle, AlertOctagon, ShieldOff } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const typeConfig = {
  warning: {
    icon: AlertTriangle,
    color: "text-amber-400",
    bg: "bg-amber-400/10",
    border: "border-amber-400/20",
    dot: "bg-amber-400",
  },
  critical: {
    icon: AlertOctagon,
    color: "text-orange-400",
    bg: "bg-orange-400/10",
    border: "border-orange-400/20",
    dot: "bg-orange-400",
  },
  subsidy_lost: {
    icon: ShieldOff,
    color: "text-red-400",
    bg: "bg-red-400/10",
    border: "border-red-400/20",
    dot: "bg-red-400",
  },
};

function NotificationItem({ n, onRead }: { n: AppNotification; onRead: (id: number) => void }) {
  const cfg = typeConfig[n.type as keyof typeof typeConfig] || typeConfig.warning;
  const Icon = cfg.icon;

  return (
    <div
      className={`p-3 rounded-lg border transition-all ${n.isRead ? "border-primary/5 bg-transparent opacity-60" : `${cfg.border} ${cfg.bg}`}`}
      data-testid={`notification-${n.id}`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
          <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <p className={`text-xs font-bold ${n.isRead ? "text-muted-foreground" : cfg.color}`}>{n.title}</p>
            {!n.isRead && (
              <button
                onClick={() => onRead(n.id)}
                className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                data-testid={`button-mark-read-${n.id}`}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{n.message}</p>
          <p className="text-[10px] text-muted-foreground/50 mt-1">
            {new Date(n.createdAt).toLocaleDateString()} · {n.unitsConsumed} kWh
          </p>
        </div>
      </div>
    </div>
  );
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading } = useGetNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const unreadCount = data?.unreadCount ?? 0;
  const notifications = data?.notifications ?? [];

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey() });

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, { onSuccess: invalidate });
  };

  const handleMarkAll = () => {
    markAll.mutate(undefined, { onSuccess: invalidate });
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        data-testid="button-notification-bell"
        className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
          open
            ? "bg-primary/15 text-primary border border-primary/30"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
        }`}
      >
        <div className="relative">
          <Bell className="w-4 h-4 flex-shrink-0" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center leading-none shadow-[0_0_6px_rgba(239,68,68,0.6)]">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
        <span>Alerts</span>
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

          {/* Panel */}
          <div className="absolute left-full top-0 ml-2 w-80 z-50 rounded-xl border border-primary/20 bg-card/95 backdrop-blur-xl shadow-[0_0_30px_rgba(0,212,255,0.1)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-primary/10">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" />
                <span className="text-sm font-bold text-foreground">Alerts</span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-red-500/20 text-red-400">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAll}
                    data-testid="button-mark-all-read"
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                  >
                    <CheckCheck className="w-3 h-3" />
                    All read
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="max-h-96 overflow-y-auto p-3 space-y-2">
              {isLoading && (
                <>
                  <Skeleton className="h-16 rounded-lg" />
                  <Skeleton className="h-16 rounded-lg" />
                </>
              )}

              {!isLoading && notifications.length === 0 && (
                <div className="py-8 text-center">
                  <Bell className="w-8 h-8 text-primary/20 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No alerts yet. Run a prediction to get notified about your subsidy risk.</p>
                </div>
              )}

              {!isLoading && notifications.map((n) => (
                <NotificationItem key={n.id} n={n} onRead={handleMarkRead} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
