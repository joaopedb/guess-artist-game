/** Nacional (artistas brasileiros, pela origem) ou Internacional (os demais). */
export type Modo = "nacional" | "internacional";
export const MODOS: readonly Modo[] = ["nacional", "internacional"];

export type Formacao = "solo" | "dupla" | "banda";

/** Atributos de um artista usados no grid. */
export interface Artista {
  id: string;
  nome: string;
  /** Ano do primeiro lançamento oficial com esse nome. */
  estreia: number;
  /** UF no Nacional; país no Internacional. */
  origem: string;
  formacao: Formacao;
  /** Gênero principal, de uma lista fechada por Modo (shared/generos.json). */
  genero: string;
}

export type Coluna = "estreia" | "origem" | "formacao" | "genero" | "parecidos";
export type EstadoPista = "exato" | "proximo" | "incorreto" | "quente" | "morno" | "frio";

/** Resultado de um campo ao comparar o Palpite com o Artista secreto. */
export interface Pista {
  coluna: Coluna;
  estado: EstadoPista;
  valor: string;
  /** Só na Estreia: "depois" = o secreto estreou depois do palpite (↑); "antes" = antes (↓). */
  seta?: "depois" | "antes";
}
