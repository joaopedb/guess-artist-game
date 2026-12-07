import type { Coluna, Modo } from "../../shared/tipos";

/** Ordem das colunas de Pistas no grid (a mesma em que o servidor monta as Pistas). */
export const COLUNAS: Coluna[] = ["estreia", "origem", "formacao", "genero", "parecidos"];

const ROTULO: Record<Coluna, string> = { estreia: "Estreia", origem: "Origem", formacao: "Formação", genero: "Gênero", parecidos: "Parecidos" };

/** Rótulo de uma coluna; com o Modo, Origem vira "Estado" (Nacional) ou "País" (Internacional). */
export function rotuloDaColuna(coluna: Coluna, modo?: Modo): string {
  if (coluna === "origem" && modo) return modo === "nacional" ? "Estado" : "País";
  return ROTULO[coluna];
}
