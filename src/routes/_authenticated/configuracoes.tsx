import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { CheckCircle2, MailWarning } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { usePerfil } from "@/lib/dados";
import { statusEmail } from "@/lib/email.functions";
import { TEMAS, temasDoMorador, type Tema } from "@/lib/temas";
import { ArteTema } from "@/components/app/ThemeArt";
import { Cartao, Titulo } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações — Casa em Dia" }, { name: "description", content: "Tema, nome e avisos por e-mail." }] }),
  component: Config,
});

const PREFS = [
  ["email_ativo", "Receber lembretes por e-mail"],
  ["pagamentos", "Avisar sobre pagamentos"],
  ["atividades", "Avisar sobre atividades"],
  ["tres_dias", "3 dias antes"],
  ["no_dia", "No dia"],
  ["vencido", "Quando vencido"],
] as const;

function Config() {
  const qc = useQueryClient();
  const { data: perfil } = usePerfil();
  const [nome, setNome] = useState("");
  useEffect(() => setNome(perfil?.nome ?? ""), [perfil?.nome]);
  const buscarStatus = useServerFn(statusEmail);
  const { data: email } = useQuery({ queryKey: ["statusEmail"], queryFn: () => buscarStatus() });
  const { data: prefs } = useQuery({
    queryKey: ["prefs", perfil?.id],
    enabled: !!perfil,
    queryFn: async () => (await supabase.from("preferencias_aviso").select("*").eq("user_id", perfil!.id).maybeSingle()).data,
  });
  const { data: envios = [] } = useQuery({
    queryKey: ["envios"],
    queryFn: async () => (await supabase.from("lembretes").select("*").order("created_at", { ascending: false }).limit(5)).data ?? [],
  });

  if (!perfil) return null;

  async function atualizarPerfil(dados: { tema?: string; nome?: string }) {
    const { error } = await supabase.from("profiles").update(dados).eq("id", perfil!.id);
    if (error) return void toast.error("Erro ao salvar.");
    toast.success("Salvo!");
    qc.invalidateQueries({ queryKey: ["perfil"] });
  }
  async function trocarPref(campo: (typeof PREFS)[number][0], valor: boolean) {
    await supabase.from("preferencias_aviso").upsert({ user_id: perfil!.id, [campo]: valor } as { user_id: string; email_ativo?: boolean });
    qc.invalidateQueries({ queryKey: ["prefs"] });
  }

  return (
    <div className="space-y-4">
      <Titulo>Configurações</Titulo>
      <Cartao>
        <h2 className="mb-3 text-lg font-bold">Seu tema</h2>
        <div className="grid grid-cols-2 gap-3">
          {temasDoMorador(perfil.morador).map((t: Tema) => (
            <button key={t} data-theme={t} onClick={() => atualizarPerfil({ tema: t })} className={cn("overflow-hidden rounded-2xl border-4 bg-background text-left text-foreground", perfil.tema === t ? "border-primary" : "border-transparent")}>
              <div className="bg-hero p-2"><ArteTema tema={t} className="h-20" /></div>
              <div className="p-2"><b className="block">{TEMAS[t].nome}</b><span className="text-xs text-muted-foreground">{TEMAS[t].descricao}</span></div>
            </button>
          ))}
        </div>
      </Cartao>
      <Cartao>
        <h2 className="mb-3 text-lg font-bold">Seu nome</h2>
        <div className="flex gap-2">
          <Input className="h-12" value={nome} onChange={(e) => setNome(e.target.value)} />
          <Button size="lg" className="h-12" onClick={() => atualizarPerfil({ nome })}>Salvar</Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">E-mail: {perfil.email} · Morador {perfil.morador}</p>
      </Cartao>
      <Cartao>
        <h2 className="mb-3 text-lg font-bold">Lembretes por e-mail</h2>
        {email === undefined ? (
          <p className="text-muted-foreground">Verificando...</p>
        ) : email.conectado ? (
          <div className="mb-3 flex items-center gap-2 rounded-xl bg-success/15 p-3 font-semibold"><CheckCircle2 className="h-5 w-5 text-success" /> E-mail conectado. Os avisos saem 1 vez por dia, automaticamente.</div>
        ) : (
          <div className="mb-3 flex items-start gap-2 rounded-xl border-2 border-destructive bg-destructive/10 p-3 font-semibold">
            <MailWarning className="h-5 w-5 shrink-0 text-destructive" /> O e-mail ainda não está conectado. Nenhum aviso será enviado até a conexão com o Resend ser feita.
          </div>
        )}
        {PREFS.map(([campo, rotulo]) => (
          <label key={campo} className="flex items-center justify-between border-b border-border py-3 font-semibold last:border-0">
            {rotulo}
            <Switch checked={prefs ? Boolean(prefs[campo]) : true} onCheckedChange={(v) => trocarPref(campo, v)} />
          </label>
        ))}
        {envios.length > 0 && (
          <div className="mt-3 text-xs text-muted-foreground">
            <b>Últimos avisos:</b>
            {envios.map((e) => <p key={e.id}>{e.data_ref} · {e.tipo} · {e.nivel} · {e.status}</p>)}
          </div>
        )}
      </Cartao>
    </div>
  );
}
