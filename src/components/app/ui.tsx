import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Titulo({ children, acao }: { children: ReactNode; acao?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">{children}</h1>
      {acao}
    </div>
  );
}

export function Cartao({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-soft", className)}>{children}</section>;
}

export const selectClass = "h-12 w-full rounded-md border border-input bg-background px-3 text-base";

export const STATUS_CLASSE: Record<string, string> = {
  pendente: "bg-warning/20 text-foreground border-l-4 border-warning",
  pago: "bg-success/15 text-foreground border-l-4 border-success line-through opacity-70",
  atrasado: "bg-destructive/15 text-foreground border-l-4 border-destructive",
};
