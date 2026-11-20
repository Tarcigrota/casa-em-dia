export type Tema = "pomar" | "ursinhos" | "abstrato" | "ferro";
export const TEMAS: Record<Tema, { nome: string; descricao: string }> = {
  pomar: { nome: "Pomar", descricao: "Laranja, folhas e frutas fresquinhas" },
  ursinhos: { nome: "Ursinhos Carinhosos", descricao: "Cores do arco-íris e ursinhos fofos" },
  abstrato: { nome: "Abstrato", descricao: "Verde, branco e preto com formas sutis" },
  ferro: { nome: "Homem de Ferro", descricao: "Vermelho, dourado e preto" },
};
export const temasDoMorador = (morador: number): Tema[] => (morador === 2 ? ["abstrato", "ferro"] : ["pomar", "ursinhos"]);
