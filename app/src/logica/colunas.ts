import type { Coluna, Modo } from "../../shared/tipos";

/** Ordem das colunas de Pistas no grid (a mesma em que o servidor monta as Pistas). */
export const COLUNAS: Coluna[] = ["genero", "origem", "formacao", "decada", "popularidade"];

const ROTULO: Record<Coluna, string> = { genero: "Gênero", origem: "Origem", formacao: "Formação", decada: "Década", popularidade: "Popularidade" };

/** Rótulo de uma coluna; com o Modo, Origem vira "Estado" (Nacional) ou "País" (Internacional). */
export function rotuloDaColuna(coluna: Coluna, modo?: Modo): string {
  if (coluna === "origem" && modo) return modo === "nacional" ? "Estado" : "País";
  return ROTULO[coluna];
}
