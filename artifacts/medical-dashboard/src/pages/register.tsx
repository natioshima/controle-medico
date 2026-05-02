import { useState } from "react";
import { Link } from "wouter";
import { useRegister } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Clock } from "lucide-react";

export default function RegisterPage() {
  const { toast } = useToast();
  const register = useRegister();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate(
      { data: { name, email, password } },
      {
        onSuccess: () => {
          setDone(true);
        },
        onError: (err) => {
          toast({
            title: "Erro ao registrar",
            description: (err as { message?: string })?.message || "Verifique os dados e tente novamente.",
            variant: "destructive",
          });
        },
      }
    );
  };

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-md shadow-lg border-border">
          <CardContent className="pt-10 pb-10 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
              <Clock className="h-8 w-8 text-amber-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Conta criada com sucesso!</h2>
            <p className="text-muted-foreground text-sm mb-6">
              Sua conta está <strong>aguardando aprovação</strong> do administrador.
              Você receberá acesso assim que sua conta for aprovada.
            </p>
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 text-left mb-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <div className="text-sm text-amber-800">
                  <p className="font-semibold mb-1">O que acontece agora?</p>
                  <ul className="space-y-1 list-disc list-inside text-amber-700">
                    <li>O administrador será notificado</li>
                    <li>Sua conta será revisada</li>
                    <li>Após aprovação, você pode fazer login</li>
                  </ul>
                </div>
              </div>
            </div>
            <Link href="/login" className="text-sm font-medium text-primary hover:underline">
              Voltar para o login
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md shadow-lg border-border">
        <CardHeader className="space-y-2 text-center pb-6">
          <div className="mx-auto bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="19" y1="8" x2="19" y2="14"></line><line x1="22" y1="11" x2="16" y2="11"></line></svg>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-primary">Criar Conta</CardTitle>
          <CardDescription className="text-muted-foreground">
            Após o cadastro, aguarde a aprovação do administrador
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo</Label>
              <Input
                id="name"
                placeholder="Dra. Ana Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="dr@clinica.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-background"
              />
            </div>
            <Button type="submit" className="w-full mt-6" disabled={register.isPending}>
              {register.isPending ? "Criando conta..." : "Criar conta"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center border-t p-4 text-sm text-muted-foreground">
          Já tem uma conta?
          <Link href="/login" className="ml-1 font-medium text-primary hover:underline">
            Entre aqui
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
