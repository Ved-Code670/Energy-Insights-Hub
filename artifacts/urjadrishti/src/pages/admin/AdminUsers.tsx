import { useState } from "react";
import { Link } from "wouter";
import { useAdminGetUsers, useAdminUpdateUser, useAdminDeleteUser, getAdminGetUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/components/layout/AdminLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Users, UserCheck, UserX, Trash2, ExternalLink, Shield, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const { data: users, isLoading } = useAdminGetUsers();
  const updateUser = useAdminUpdateUser();
  const deleteUser = useAdminDeleteUser();
  const { toast } = useToast();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const toggleActive = (id: number, isActive: boolean) => {
    updateUser.mutate(
      { id, data: { isActive: !isActive } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminGetUsersQueryKey() });
          toast({ title: `User ${!isActive ? "activated" : "deactivated"}` });
        },
      }
    );
  };

  const toggleRole = (id: number, role: string) => {
    const newRole = role === "admin" ? "user" : "admin";
    updateUser.mutate(
      { id, data: { role: newRole } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminGetUsersQueryKey() });
          toast({ title: `Role changed to ${newRole}` });
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this user and all their data? This cannot be undone.")) return;
    setDeletingId(id);
    deleteUser.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminGetUsersQueryKey() });
          toast({ title: "User deleted" });
          setDeletingId(null);
        },
        onError: () => {
          toast({ title: "Delete failed", variant: "destructive" });
          setDeletingId(null);
        },
      }
    );
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-foreground mb-1">User Management</h1>
            <p className="text-muted-foreground text-sm">Manage all registered consumers and their access</p>
          </div>
          {users && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-secondary/20 bg-secondary/5">
              <Users className="w-4 h-4 text-secondary" />
              <span className="text-sm font-bold text-secondary">{users.length} Users</span>
            </div>
          )}
        </div>

        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        )}

        {!isLoading && users && (
          <div className="rounded-xl border border-secondary/20 overflow-hidden bg-card/40">
            <table className="w-full text-sm">
              <thead className="bg-secondary/5 border-b border-secondary/20">
                <tr>
                  {["User", "Meter ID", "Role", "Predictions", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left text-xs text-muted-foreground uppercase tracking-wider py-3 px-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary/10">
                {users.map((u) => (
                  <tr key={u.id} data-testid={`row-user-${u.id}`} className="hover:bg-secondary/5 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-secondary/20 border border-secondary/30 flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-secondary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-muted-foreground">{u.meterId || "—"}</td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => toggleRole(u.id, u.role)}
                        data-testid={`button-toggle-role-${u.id}`}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold uppercase transition-all ${u.role === "admin" ? "bg-secondary/20 text-secondary hover:bg-secondary/30" : "bg-muted/30 text-muted-foreground hover:bg-muted/50"}`}
                      >
                        {u.role === "admin" ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                        {u.role}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-mono text-primary font-bold">{u.totalPredictions}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => toggleActive(u.id, u.isActive)}
                        data-testid={`button-toggle-active-${u.id}`}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold uppercase transition-all ${u.isActive ? "bg-emerald-400/10 text-emerald-400 hover:bg-emerald-400/20" : "bg-red-400/10 text-red-400 hover:bg-red-400/20"}`}
                      >
                        {u.isActive ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                        {u.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/users/${u.id}`}>
                          <button className="p-1.5 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" data-testid={`button-view-user-${u.id}`}>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDelete(u.id)}
                          disabled={deletingId === u.id}
                          className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          data-testid={`button-delete-user-${u.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
