import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Pagamento = Tables<"pagamentos">;
export type Tarefa = Tables<"tarefas">;
export type Atividade = Tables<"atividades">;
export type Perfil = Tables<"profiles">;

export function usePerfil() {
  return useQuery({
    queryKey: ["perfil"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data, error } = await supabase.from("profiles").select("*").eq("id", u.user.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function usePagamentos(de: string, ate: string) {
  return useQuery({
    queryKey: ["pagamentos", de, ate],
    queryFn: async () => {
      const { data, error } = await supabase.from("pagamentos").select("*").gte("vencimento", de).lte("vencimento", ate).order("vencimento");
      if (error) throw error;
      return data;
    },
  });
}

export function usePagamentosAbertosAte(ate: string) {
  return useQuery({
    queryKey: ["pagamentos", "abertos", ate],
    queryFn: async () => {
      const { data, error } = await supabase.from("pagamentos").select("*").neq("status", "pago").lte("vencimento", ate).order("vencimento");
      if (error) throw error;
      return data;
    },
  });
}

export function useTarefas(de: string, ate: string) {
  return useQuery({
    queryKey: ["tarefas", de, ate],
    queryFn: async () => {
      const { data, error } = await supabase.from("tarefas").select("*").gte("dia", de).lte("dia", ate).order("horario", { nullsFirst: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useAtividades(de: string, ate: string) {
  return useQuery({
    queryKey: ["atividades", de, ate],
    queryFn: async () => {
      const { data, error } = await supabase.from("atividades").select("*").gte("data", de).lte("data", ate).order("horario", { nullsFirst: true });
      if (error) throw error;
      return data;
    },
  });
}
