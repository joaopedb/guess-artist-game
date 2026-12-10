import { MODOS, type Modo } from "../../shared/tipos";

/** Janelas do jogo com endereço próprio: /nacional/estatisticas, /internacional/como-jogar… */
export const JANELAS = ["estatisticas", "como-jogar"] as const;
export type Janela = (typeof JANELAS)[number];

export type Rota = { modo: Modo | null; janela: Janela | null };

/** "/" → sem modo (abre o último jogado); endereço desconhecido → null. */
export function lerRota(caminho: string): Rota | null {
  const partes = caminho.split("/").filter(Boolean);
  if (partes.length === 0) return { modo: null, janela: null };
  const [modo, janela, ...resto] = partes;
  if (!MODOS.includes(modo as Modo) || resto.length) return null;
  if (janela === undefined) return { modo: modo as Modo, janela: null };
  return JANELAS.includes(janela as Janela) ? { modo: modo as Modo, janela: janela as Janela } : null;
}

export const caminhoDe = (modo: Modo, janela?: Janela | null) => (janela ? `/${modo}/${janela}` : `/${modo}`);
