import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Home } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArteTema } from "@/components/app/ThemeArt";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Casa em Dia" },
      { name: "description", content: "Acesse sua organização da casa." },
      { property: "og:title", content: "Entrar — Casa em Dia" },
      { property: "og:description", content: "Acesse sua organização da casa." },
    ],
  }),
  component: Auth,
});

function Auth() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    setCarregando(false);
    if (error) return setErro("E-mail ou senha incorretos.");
    nav({ to: "/painel", replace: true });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 overflow-hidden rounded-3xl bg-hero p-5 text-hero-foreground shadow-soft">
          <div className="flex items-center gap-2">
            <Home className="h-7 w-7" />
            <h1 className="text-3xl font-bold">Casa em Dia</h1>
          </div>
          <p className="mt-1 opacity-90">A casa organizada, para os dois.</p>
          <ArteTema tema="pomar" className="mt-3 h-28" />
        </div>
        <form onSubmit={entrar} className="space-y-4 rounded-3xl bg-card p-5 shadow-soft">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" autoComplete="email" required className="h-12 text-base" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="senha">Senha</Label>
            <Input id="senha" type="password" autoComplete="current-password" required className="h-12 text-base" value={senha} onChange={(e) => setSenha(e.target.value)} />
          </div>
          {erro && <p className="text-sm font-semibold text-destructive">{erro}</p>}
          <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">Acesso apenas para os moradores da casa.</p>
        </form>
      </div>
    </main>
  );
}
