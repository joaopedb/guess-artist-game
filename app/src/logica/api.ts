import type { ArtistaDaLista, EstadoDesafio, EstadoDia } from "../../shared/api";
import type { Modo } from "../../shared/tipos";

export class ErroDaApi extends Error {
  constructor(readonly codigo: string) {
    super(codigo);
  }
}

async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { credentials: "same-origin", ...init });
  const corpo = (await r.json().catch(() => ({}))) as T & { erro?: string };
  if (!r.ok) throw new ErroDaApi(corpo.erro ?? `http-${r.status}`);
  return corpo;
}

export const buscarDia = (modo: Modo) => pedir<EstadoDia>(`/api/dia?modo=${modo}`);

export const buscarArtistas = (modo: Modo) => pedir<ArtistaDaLista[]>(`/artistas/${modo}.json`);

export type Jogada = { data: string; modo: Modo; desafio: number } & ({ artista: string } | { dica: true } | { desistir: true });

export const jogar = (jogada: Jogada) =>
  pedir<EstadoDesafio>("/api/palpite", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(jogada),
  });

const MENSAGENS: Record<string, string> = {
  "palpite-repetido": "Você já tentou esse artista.",
  "artista-desconhecido": "Escolha um artista da lista.",
  "partida-terminada": "Esse desafio já terminou.",
  "ultima-tentativa": "Na última tentativa não dá para pedir dica: dê um palpite ou desista.",
  "so-na-ultima": "Só dá para desistir na última tentativa.",
  "dia-encerrado": "Esse dia já virou. Recarregue a página para jogar os desafios de hoje.",
  "jogada-simultanea": "Essa jogada cruzou com outra. Recarregue a página para ver o desafio atualizado.",
  "sem-desafios": "Os desafios de hoje ainda não chegaram. Volte daqui a pouco.",
};

export const mensagemDeErro = (e: unknown) =>
  (e instanceof ErroDaApi && MENSAGENS[e.codigo]) || "Não deu para falar com o servidor. Tente de novo.";
