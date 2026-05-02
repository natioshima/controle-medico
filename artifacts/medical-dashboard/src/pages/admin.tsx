import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useAdminListUsers,
  getAdminListUsersQueryKey,
  useAdminDeleteUser,
  useAdminResetUserData,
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

export default function AdminPage() {
  const { user } = useAuth();
  const { data: users, isLoading } = useAdminListUsers();
  const deleteUser = useAdminDeleteUser();
  const resetData = useAdminResetUserData();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const confirmReset = (id: number) => {
    setSelectedUserId(id);
    setResetDialogOpen(true);
  };

  const confirmDelete = (id: number) => {
    setSelectedUserId(id);
    setDeleteDialogOpen(true);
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
        onError: () => {
          toast({ title: "Erro ao resetar dados", variant: "destructive" });
        },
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
        onError: () => {
          toast({ title: "Erro ao deletar usuário", variant: "destructive" });
        },
        onSettled: () => setDeleteDialogOpen(false),
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Spinner size="lg" className="text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Painel Administrativo
        </h1>
        <p className="text-muted-foreground mt-2">
          Gerencie os usuários do sistema.
        </p>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead>Atendimentos</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(users as AdminUser[] | undefined)?.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Badge
                    variant={u.role === "admin" ? "default" : "secondary"}
                  >
                    {u.role === "admin" ? "Administrador" : "Médico"}
                  </Badge>
                </TableCell>
                <TableCell>
                  {format(new Date(u.createdAt), "dd/MM/yyyy", {
                    locale: ptBR,
                  })}
                </TableCell>
                <TableCell>{u.attendanceCount}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => confirmReset(u.id)}
                    disabled={
                      resetData.isPending && selectedUserId === u.id
                    }
                  >
                    Resetar dados
                  </Button>
                  {user?.id !== u.id && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => confirmDelete(u.id)}
                      disabled={
                        deleteUser.isPending && selectedUserId === u.id
                      }
                    >
                      Deletar usuário
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {(users as AdminUser[] | undefined)?.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground py-8"
                >
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resetar dados do usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              Isso excluirá permanentemente todos os atendimentos deste
              usuário. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset}>
              Continuar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              Isso excluirá o usuário e todos os seus dados. Esta ação não
              pode ser desfeita.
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
