import type { Partida, Tentativa } from "./partida";
import type { Numeros } from "./numeros";
import type { Modo } from "./tipos";

export interface FaixaCompleta {
  titulo: string;
  preview: string;
  capa: string;
}

export interface Revelacao {
  artista: { id: string; nome: string };
  faixas: FaixaCompleta[];
  capa: string;
  cor: string | null;
  /** Agregado de todos os jogadores desse Desafio, já contando quem acabou de terminar. */
  numeros: Numeros;
}

/** O que o navegador recebe sobre um Desafio. */
export interface EstadoDesafio {
  numero: number;
  status: Partida["status"];
  tentativas: Tentativa[];
  /** Só as faixas liberadas, e só a URL do áudio: o título e a capa podem entregar o artista. */
  faixas: { preview: string }[];
  revelacao?: Revelacao;
}

/** Resposta de GET /api/dia. */
export interface EstadoDia {
  data: string;
  modo: Modo;
  desafios: EstadoDesafio[];
}

/** Item da lista estática de artistas (autocomplete). */
export interface ArtistaDaLista {
  id: string;
  nome: string;
}
