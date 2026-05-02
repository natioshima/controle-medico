import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useAdminListUsers,
  useAdminGetStats,
  getAdminListUsersQueryKey,
  getAdminGetStatsQueryKey,
  useAdminDeleteUser,
  useAdminResetUserData,
  useAdminUpdateUserStatus,
  type AdminUser,
} from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Copy,
  Check,
  Link2,
  Users,
  UserCheck,
  Clock,
  ShieldX,
  CalendarDays,
  Trash2,
  RotateCcw,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function StatusBadge({ status }: { status: string }) {
  if (status === "active")
    return <Badge className="bg-green-100 text-green-800 border-green-200 hover:bg-green-100">Ativo</Badge>;
  if (status === "pending")
    return <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100">Pendente</Badge>;
  return <Badge className="bg-red-100 text-red-800 border-red-200 hover:bg-red-100">Bloqueado</Badge>;
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <div className={`rounded-lg p-1.5 ${color}`}>{icon}</div>
        <span className="text-xs font-medium text-muted-foreground leading-tight">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function UserCard({
  u,
  currentUserId,
  onApprove,
  onBlock,
  onUnblock,
  onReset,
  onDelete,
  isPending,
}: {
  u: AdminUser;
  currentUserId?: number;
  onApprove: (id: number) => void;
  onBlock: (id: number) => void;
  onUnblock: (id: number) => void;
  onReset: (id: number) => void;
  onDelete: (id: number) => void;
  isPending: boolean;
}) {
  const isSelf = u.id === currentUserId;

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 truncate">{u.name}</p>
          <p className="text-sm text-muted-foreground break-all">{u.email}</p>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <Badge variant={u.role === "admin" ? "default" : "secondary"} className="text-xs">
            {u.role === "admin" ? "Admin" : "Médico"}
          </Badge>
          <StatusBadge status={u.status} />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-2">
        <span>{u.attendanceCount} atendimento{u.attendanceCount !== 1 ? "s" : ""}</span>
        <span>Desde {format(new Date(u.createdAt), "dd/MM/yyyy", { locale: ptBR })}</span>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        {u.status === "pending" && (
          <Button
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white text-xs"
            onClick={() => onApprove(u.id)}
            disabled={isPending}
          >
            ✓ Aprovar
          </Button>
        )}
        {u.status === "active" && !isSelf && (
          <Button
            size="sm"
            variant="outline"
            className="border-orange-300 text-orange-600 hover:bg-orange-50 text-xs"
            onClick={() => onBlock(u.id)}
            disabled={isPending}
          >
            Bloquear
          </Button>
        )}
        {u.status === "blocked" && (
          <Button
            size="sm"
            variant="outline"
            className="border-green-300 text-green-700 hover:bg-green-50 text-xs"
            onClick={() => onUnblock(u.id)}
            disabled={isPending}
          >
            Desbloquear
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          className="text-xs gap-1"
          onClick={() => onReset(u.id)}
        >
          <RotateCcw className="h-3 w-3" />
          Resetar dados
        </Button>
        {!isSelf && (
          <Button
            size="sm"
            variant="destructive"
            className="text-xs gap-1"
            onClick={() => onDelete(u.id)}
          >
            <Trash2 className="h-3 w-3" />
            Deletar
          </Button>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user } = useAuth();
  const { data: users, isLoading } = useAdminListUsers();
  const { data: stats } = useAdminGetStats();
  const deleteUser = useAdminDeleteUser();
  const resetData = useAdminResetUserData();
  const updateStatus = useAdminUpdateUserStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyInviteLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/register`);
    setCopied(true);
    toast({ title: "Link copiado!", description: "Envie o link para o novo médico se cadastrar." });
    setTimeout(() => setCopied(false), 2500);
  };

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
    queryClient.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
  };

  const handleStatusChange = (id: number, status: "active" | "blocked") => {
    updateStatus.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          const label = status === "active" ? "aprovada" : "bloqueada";
          toast({ title: `Conta ${label} com sucesso` });
          invalidate();
        },
        onError: () => toast({ title: "Erro ao atualizar status", variant: "destructive" }),
      }
    );
  };

  const handleReset = () => {
    if (!selectedUserId) return;
    resetData.mutate(
      { id: selectedUserId },
      {
        onSuccess: () => { toast({ title: "Dados resetados com sucesso" }); invalidate(); },
        onError: () => toast({ title: "Erro ao resetar dados", variant: "destructive" }),
        onSettled: () => setResetDialogOpen(false),
      }
    );
  };

  const handleDelete = () => {
    if (!selectedUserId) return;
    deleteUser.mutate(
      { id: selectedUserId },
      {
        onSuccess: () => { toast({ title: "Usuário deletado com sucesso" }); invalidate(); },
        onError: () => toast({ title: "Erro ao deletar usuário", variant: "destructive" }),
        onSettled: () => setDeleteDialogOpen(false),
      }
    );
  };

  const confirmReset = (id: number) => { setSelectedUserId(id); setResetDialogOpen(true); };
  const confirmDelete = (id: number) => { setSelectedUserId(id); setDeleteDialogOpen(true); };

  const allUsers = (users as AdminUser[] | undefined) ?? [];
  const pendingUsers = allUsers.filter((u) => u.status === "pending");
  const otherUsers = allUsers.filter((u) => u.status !== "pending");

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Spinner size="lg" className="text-primary" />
      </div>
    );
  }

  const cardProps = {
    currentUserId: user?.id,
    onApprove: (id: number) => handleStatusChange(id, "active"),
    onBlock: (id: number) => handleStatusChange(id, "blocked"),
    onUnblock: (id: number) => handleStatusChange(id, "active"),
    onReset: confirmReset,
    onDelete: confirmDelete,
    isPending: updateStatus.isPending,
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-6 space-y-6">

      {/* Header */}
      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">Painel Administrativo</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie usuários e aprovações de acesso.</p>
        </div>
        <Button
          onClick={handleCopyInviteLink}
          variant="outline"
          className="w-full sm:w-auto flex items-center gap-2 border-primary/40 text-primary hover:bg-primary/5"
        >
          {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
          {copied ? "Link copiado!" : "Copiar link de convite"}
        </Button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard icon={<Users className="h-4 w-4 text-blue-600" />} label="Total de usuários" value={stats.totalUsers} color="bg-blue-50" />
          <StatCard icon={<UserCheck className="h-4 w-4 text-green-600" />} label="Ativos" value={stats.activeUsers} color="bg-green-50" />
          <StatCard icon={<Clock className="h-4 w-4 text-amber-600" />} label="Pendentes" value={stats.pendingUsers} color="bg-amber-50" />
          <StatCard icon={<ShieldX className="h-4 w-4 text-red-600" />} label="Bloqueados" value={stats.blockedUsers} color="bg-red-50" />
          <StatCard icon={<CalendarDays className="h-4 w-4 text-primary" />} label="Atendimentos" value={stats.totalAttendances} color="bg-primary/10" />
        </div>
      )}

      {/* Pending approvals */}
      {pendingUsers.length > 0 ? (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-5 w-5 text-amber-500" />
            <h2 className="text-base font-semibold text-gray-900">Aprovações Pendentes</h2>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
              {pendingUsers.length}
            </span>
          </div>
          <div className="space-y-3">
            {pendingUsers.map((u) => (
              <UserCard key={u.id} u={u} {...cardProps} />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <UserCheck className="h-5 w-5 text-green-500 shrink-0" />
          Nenhuma aprovação pendente no momento.
        </div>
      )}

      {/* All users */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">Todos os Usuários</h2>
        <div className="space-y-3">
          {otherUsers.map((u) => (
            <UserCard key={u.id} u={u} {...cardProps} />
          ))}
          {otherUsers.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">Nenhum usuário encontrado.</p>
          )}
        </div>
      </div>

      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resetar dados do usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              Isso excluirá permanentemente todos os atendimentos deste usuário. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset}>Confirmar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              Isso excluirá o usuário e todos os seus dados. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Deletar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
