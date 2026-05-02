import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useAdminListUsers,
  useAdminGetStats,
  getAdminListUsersQueryKey,
  useAdminDeleteUser,
  useAdminResetUserData,
  useAdminUpdateUserStatus,
  type AdminUser,
} from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Copy, Check, Link2, Users, UserCheck, Clock, ShieldX, CalendarDays } from "lucide-react";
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
  if (status === "active") return <Badge className="bg-green-100 text-green-800 border-green-200 hover:bg-green-100">Ativo</Badge>;
  if (status === "pending") return <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100">Pendente</Badge>;
  return <Badge className="bg-red-100 text-red-800 border-red-200 hover:bg-red-100">Bloqueado</Badge>;
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        <div className={`rounded-lg p-2 ${color}`}>{icon}</div>
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
      </div>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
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

  const confirmReset = (id: number) => { setSelectedUserId(id); setResetDialogOpen(true); };
  const confirmDelete = (id: number) => { setSelectedUserId(id); setDeleteDialogOpen(true); };

  const handleStatusChange = (id: number, status: "active" | "blocked") => {
    updateStatus.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          const label = status === "active" ? "aprovada" : "bloqueada";
          toast({ title: `Conta ${label} com sucesso` });
          queryClient.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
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
        onSuccess: () => {
          toast({ title: "Dados resetados com sucesso" });
          queryClient.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
        },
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
        onSuccess: () => {
          toast({ title: "Usuário deletado com sucesso" });
          queryClient.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
        },
        onError: () => toast({ title: "Erro ao deletar usuário", variant: "destructive" }),
        onSettled: () => setDeleteDialogOpen(false),
      }
    );
  };

  const allUsers = (users as AdminUser[] | undefined) ?? [];
  const pendingUsers = allUsers.filter((u) => u.status === "pending");
  const activeUsers = allUsers.filter((u) => u.status === "active");
  const blockedUsers = allUsers.filter((u) => u.status === "blocked");

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Spinner size="lg" className="text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8">

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Painel Administrativo</h1>
          <p className="text-muted-foreground mt-1">Gerencie usuários e aprovações de acesso.</p>
        </div>
        <Button
          onClick={handleCopyInviteLink}
          variant="outline"
          className="flex items-center gap-2 border-primary/40 text-primary hover:bg-primary/5"
        >
          {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
          {copied ? "Link copiado!" : "Copiar link de convite"}
        </Button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
          <StatCard icon={<Users className="h-5 w-5 text-blue-600" />} label="Total de usuários" value={stats.totalUsers} color="bg-blue-50" />
          <StatCard icon={<UserCheck className="h-5 w-5 text-green-600" />} label="Ativos" value={stats.activeUsers} color="bg-green-50" />
          <StatCard icon={<Clock className="h-5 w-5 text-amber-600" />} label="Pendentes" value={stats.pendingUsers} color="bg-amber-50" />
          <StatCard icon={<ShieldX className="h-5 w-5 text-red-600" />} label="Bloqueados" value={stats.blockedUsers} color="bg-red-50" />
          <StatCard icon={<CalendarDays className="h-5 w-5 text-primary" />} label="Atendimentos" value={stats.totalAttendances} color="bg-primary/10" />
        </div>
      )}

      {/* Pending approvals */}
      {pendingUsers.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-gray-900">Aprovações Pendentes</h2>
            <span className="ml-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-700">
              {pendingUsers.length}
            </span>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-amber-200">
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Solicitado em</TableHead>
                  <TableHead className="text-right">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingUsers.map((u) => (
                  <TableRow key={u.id} className="border-amber-200">
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(u.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handleStatusChange(u.id, "active")}
                          disabled={updateStatus.isPending}
                        >
                          ✓ Aprovar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-300 text-red-600 hover:bg-red-50"
                          onClick={() => confirmDelete(u.id)}
                        >
                          ✕ Reprovar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {pendingUsers.length === 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
          <UserCheck className="h-5 w-5 text-green-500" />
          Nenhuma aprovação pendente no momento.
        </div>
      )}

      {/* All users table */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Todos os Usuários</h2>
        <div className="rounded-xl border bg-white overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Cadastrado em</TableHead>
                <TableHead className="text-center">Atendimentos</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allUsers.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell>
                    <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                      {u.role === "admin" ? "Admin" : "Médico"}
                    </Badge>
                  </TableCell>
                  <TableCell><StatusBadge status={u.status} /></TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(u.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                  </TableCell>
                  <TableCell className="text-center font-medium">{u.attendanceCount}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5 flex-wrap">
                      {u.status === "active" && user?.id !== u.id && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-orange-300 text-orange-600 hover:bg-orange-50"
                          onClick={() => handleStatusChange(u.id, "blocked")}
                          disabled={updateStatus.isPending}
                        >
                          Bloquear
                        </Button>
                      )}
                      {u.status === "blocked" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-green-300 text-green-700 hover:bg-green-50"
                          onClick={() => handleStatusChange(u.id, "active")}
                          disabled={updateStatus.isPending}
                        >
                          Desbloquear
                        </Button>
                      )}
                      {u.status === "pending" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-green-300 text-green-700 hover:bg-green-50"
                          onClick={() => handleStatusChange(u.id, "active")}
                          disabled={updateStatus.isPending}
                        >
                          Aprovar
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => confirmReset(u.id)}
                        disabled={resetData.isPending && selectedUserId === u.id}
                      >
                        Resetar dados
                      </Button>
                      {user?.id !== u.id && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => confirmDelete(u.id)}
                          disabled={deleteUser.isPending && selectedUserId === u.id}
                        >
                          Deletar
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {allUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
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
