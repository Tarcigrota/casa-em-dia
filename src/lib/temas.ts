export type Tema = "pomar" | "ursinhos" | "abstrato" | "ferro";
export const TEMAS: Record<Tema, { nome: string; descricao: string }> = {
  pomar: { nome: "Pomar", descricao: "Laranja, folhas e frutas fresquinhas" },
  ursinhos: { nome: "Arco-íris", descricao: "Cores do arco-íris e bichinhos fofos" },
  abstrato: { nome: "Abstrato", descricao: "Verde, branco e preto com formas sutis" },
  ferro: { nome: "Armadura", descricao: "Vermelho, dourado e preto" },
};
export const temasDoMorador = (morador: number): Tema[] => (morador === 2 ? ["abstrato", "ferro"] : ["pomar", "ursinhos"]);
