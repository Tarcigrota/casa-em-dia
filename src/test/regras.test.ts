import { describe, expect, it } from "vitest";
import { nivelLembrete, statusEfetivo } from "@/lib/datas";

describe("lembretes", () => {
  const hoje = "2026-11-20";
  it("vencido antes de hoje", () => expect(nivelLembrete("2026-11-19", hoje)).toBe("vencido"));
  it("vence hoje", () => expect(nivelLembrete("2026-11-20", hoje)).toBe("hoje"));
  it("em até 3 dias", () => expect(nivelLembrete("2026-11-23", hoje)).toBe("tres_dias"));
  it("depois de 3 dias não lembra", () => expect(nivelLembrete("2026-11-24", hoje)).toBeNull());
});

describe("status do pagamento", () => {
  it("pendente vencido vira atrasado", () =>
    expect(statusEfetivo({ status: "pendente", vencimento: "2026-11-19" }, "2026-11-20")).toBe("atrasado"));
  it("pago continua pago", () =>
    expect(statusEfetivo({ status: "pago", vencimento: "2026-11-01" }, "2026-11-20")).toBe("pago"));
});
