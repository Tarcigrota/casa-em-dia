import { addDays, format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export const iso = (d: Date) => format(d, "yyyy-MM-dd");
export const hojeISO = () => iso(new Date());
export const somaDias = (dataISO: string, n: number) => iso(addDays(parseISO(dataISO), n));
export const fmt = (dataISO: string, padrao = "dd/MM") => format(parseISO(dataISO), padrao, { locale: ptBR });
export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export type Status = "pendente" | "pago" | "atrasado";
/** Pendente com vencimento já passado conta como atrasado. */
export function statusEfetivo(p: { status: string; vencimento: string }, hoje = hojeISO()): Status {
  if (p.status === "pendente" && p.vencimento < hoje) return "atrasado";
  return p.status as Status;
}

export type Nivel = "vencido" | "hoje" | "tres_dias";
/** Nível do lembrete: vencido (antes de hoje), hoje, ou em até 3 dias. */
export function nivelLembrete(data: string, hoje = hojeISO()): Nivel | null {
  if (data < hoje) return "vencido";
  if (data === hoje) return "hoje";
  if (data <= somaDias(hoje, 3)) return "tres_dias";
  return null;
}

export const NIVEL_ROTULO: Record<Nivel, string> = {
  vencido: "Vencido",
  hoje: "Vence hoje",
  tres_dias: "Em até 3 dias",
};
