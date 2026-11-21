import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { addWeeks, startOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight, Copy, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useTarefas, type Tarefa } from "@/lib/dados";
import { fmt, hojeISO, iso, somaDias } from "@/lib/datas";
import { AreaArrastar, Arrastavel, Destino } from "@/components/app/dnd";
import { selectClass, Titulo } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/semana")({
  head: () => ({ meta: [{ title: "Semana — Casa em Dia" }, { name: "description", content: "Agenda semanal de tarefas." }] }),
  component: Semana,
});

const PRIO: Record<string, string> = { alta: "border-l-destructive", media: "border-l-warning", baixa: "border-l-success" };

function Semana() {
  const qc = useQueryClient();
  const [inicio, setInicio] = useState(() => iso(startOfWeek(new Date(), { weekStartsOn: 1 })));
  const [form, setForm] = useState<Partial<Tarefa> | null>(null);
  const fim = somaDias(inicio, 6);
  const { data: tarefas = [] } = useTarefas(inicio, fim);
  const dias = Array.from({ length: 7 }, (_, i) => somaDias(inicio, i));
  const hoje = hojeISO();
  const recarregar = () => qc.invalidateQueries({ queryKey: ["tarefas"] });

  async function mover(id: string, dia: string) {
    if (tarefas.find((t) => t.id === id)?.dia === dia) return;
    const { error } = await supabase.from("tarefas").update({ dia }).eq("id", id);
    if (error) toast.error("Não foi possível mover.");
    recarregar();
  }
  async function alternar(t: Tarefa) {
    await supabase.from("tarefas").update({ concluida: !t.concluida }).eq("id", t.id);
    recarregar();
  }
  async function copiarAnterior() {
    const de = somaDias(inicio, -7);
    const { data: u } = await supabase.auth.getUser();
    const { data } = await supabase.from("tarefas").select("*").gte("dia", de).lte("dia", somaDias(de, 6)).eq("user_id", u.user?.id ?? "");
    if (!data?.length) return void toast.info("A semana anterior não tem tarefas suas.");
    // Evita duplicar se o botão for clicado mais de uma vez
    const jaExiste = new Set(tarefas.map((t) => `${t.dia}|${t.titulo}`));
    const novas = data.filter((t) => !jaExiste.has(`${somaDias(t.dia, 7)}|${t.titulo}`));
    if (!novas.length) return void toast.info("Essas tarefas já foram copiadas para esta semana.");
    const { error } = await supabase.from("tarefas").insert(
      novas.map((t) => ({ titulo: t.titulo, dia: somaDias(t.dia, 7), horario: t.horario, prioridade: t.prioridade, compartilhado: t.compartilhado })),
    );
    if (error) return void toast.error("Erro ao copiar.");
    toast.success(`${novas.length} tarefa(s) copiada(s).`);
    recarregar();
  }
  async function salvar() {
    if (!form?.titulo || !form.dia) return void toast.error("Preencha o título.");
    const dados = { titulo: form.titulo, dia: form.dia, horario: form.horario || null, prioridade: form.prioridade ?? "media", compartilhado: form.compartilhado ?? false };
    const { error } = form.id ? await supabase.from("tarefas").update(dados).eq("id", form.id) : await supabase.from("tarefas").insert(dados);
    if (error) return void toast.error("Erro ao salvar.");
    setForm(null);
    recarregar();
  }
  async function excluir() {
    if (form?.id) await supabase.from("tarefas").delete().eq("id", form.id);
    setForm(null);
    recarregar();
  }

  return (
    <div>
      <Titulo acao={<Button variant="outline" size="lg" className="rounded-full" onClick={copiarAnterior}><Copy /> Copiar semana anterior</Button>}>Semana</Titulo>
      <div className="mb-3 flex items-center justify-between rounded-3xl bg-card p-2 shadow-soft">
        <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => setInicio(iso(addWeeks(new Date(inicio + "T12:00"), -1)))} aria-label="Semana anterior"><ChevronLeft /></Button>
        <b>{fmt(inicio)} a {fmt(fim)}</b>
        <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => setInicio(iso(addWeeks(new Date(inicio + "T12:00"), 1)))} aria-label="Próxima semana"><ChevronRight /></Button>
      </div>
      <AreaArrastar onMover={mover}>
        <div className="grid gap-3 md:grid-cols-7 md:gap-2">
          {dias.map((d) => (
            <Destino key={d} id={d} className={cn("min-h-24 rounded-2xl border border-border bg-card p-2 transition", d === hoje && "border-2 border-primary")}>
              <div className="mb-2 flex items-center justify-between">
                <b className="capitalize">{fmt(d, "EEE dd/MM")}</b>
                <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setForm({ dia: d })} aria-label="Adicionar tarefa"><Plus /></Button>
              </div>
              {tarefas.filter((t) => t.dia === d).map((t) => (
                <Arrastavel key={t.id} id={t.id} className="mb-1.5">
                  <div className={cn("flex items-center gap-2 rounded-xl border-l-4 bg-muted p-2", PRIO[t.prioridade])}>
                    <Checkbox className="h-6 w-6" checked={t.concluida} onCheckedChange={() => alternar(t)} onPointerDown={(e) => e.stopPropagation()} aria-label="Concluída" />
                    <button className={cn("min-w-0 flex-1 text-left text-sm font-semibold", t.concluida && "line-through opacity-60")} onClick={() => setForm(t)}>
                      {t.horario && <span className="mr-1 text-xs text-muted-foreground">{t.horario.slice(0, 5)}</span>}
                      {t.titulo}
                    </button>
                  </div>
                </Arrastavel>
              ))}
            </Destino>
          ))}
        </div>
      </AreaArrastar>
      <p className="mt-2 text-xs text-muted-foreground">Segure e arraste uma tarefa para outro dia. Cores: vermelho alta, amarelo média, verde baixa.</p>

      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{form?.id ? "Editar tarefa" : "Nova tarefa"}</DialogTitle></DialogHeader>
          {form && (
            <div className="space-y-3">
              <div><Label>Tarefa</Label><Input className="h-12" value={form.titulo ?? ""} onChange={(e) => setForm({ ...form, titulo: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Dia</Label><Input className="h-12" type="date" value={form.dia ?? ""} onChange={(e) => setForm({ ...form, dia: e.target.value })} /></div>
                <div><Label>Horário (opcional)</Label><Input className="h-12" type="time" value={form.horario?.slice(0, 5) ?? ""} onChange={(e) => setForm({ ...form, horario: e.target.value })} /></div>
              </div>
              <div><Label>Prioridade</Label><select className={selectClass} value={form.prioridade ?? "media"} onChange={(e) => setForm({ ...form, prioridade: e.target.value })}><option value="alta">Alta</option><option value="media">Média</option><option value="baixa">Baixa</option></select></div>
              <label className="flex items-center justify-between rounded-xl bg-muted p-3 font-semibold">Compartilhar com o outro morador<Switch checked={form.compartilhado ?? false} onCheckedChange={(v) => setForm({ ...form, compartilhado: v })} /></label>
              <div className="flex gap-2">
                {form.id && <Button variant="destructive" size="lg" onClick={excluir}><Trash2 /></Button>}
                <Button size="lg" className="flex-1" onClick={salvar}>Salvar</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
