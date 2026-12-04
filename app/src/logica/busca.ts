import type { ArtistaDaLista } from "../../shared/api";

export const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

const MAXIMO = 6;

/** Até 6 artistas cujo nome contém o texto, ignorando acentos e maiúsculas. */
export function buscar(lista: ArtistaDaLista[], texto: string): ArtistaDaLista[] {
  const t = normalizar(texto);
  if (!t) return [];
  return lista.filter((a) => normalizar(a.nome).includes(t)).slice(0, MAXIMO);
}
