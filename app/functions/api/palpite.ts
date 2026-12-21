import { diaDoJogo } from "../../shared/dia";
import { ordemDasDicas } from "../../shared/dicas";
import { aplicar, formatoAntigo, novaPartida, type Acao } from "../../shared/partida";
import { estadoPublico } from "../../server/estado";
import { ehModo, erro, json } from "../../server/http";
import { buscarArtista, buscarDesafios, buscarPartidas, buscarResumos, salvarPartida } from "../../server/repositorio";
import { sessaoDa } from "../../server/sessao";
import type { Env } from "../env";

type Corpo = { data?: unknown; modo?: unknown; desafio?: unknown; artista?: unknown; dica?: unknown; pular?: unknown };

/** POST /api/palpite com {modo, desafio, artista} ou {modo, desafio, dica: true}; `data` só para terminar
 *  uma partida que começou antes da virada do dia. `pular: true` (versão antiga do site) vale como Dica. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const sessao = sessaoDa(request);
  const falha = (status: number, codigo: string) => erro(status, codigo, sessao.setCookie);

  const corpo = (await request.json().catch(() => null)) as Corpo | null;
  if (!corpo) return falha(400, "corpo-invalido");
  const { modo, desafio: numero } = corpo;
  if (!ehModo(modo)) return falha(400, "modo-invalido");
  if (numero !== 1 && numero !== 2 && numero !== 3) return falha(400, "desafio-invalido");

  const hoje = diaDoJogo(new Date());
  const data = corpo.data ?? hoje;
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data) || data > hoje) return falha(400, "data-invalida");

  const desafio = (await buscarDesafios(env.DB, data, modo)).find((d) => d.numero === numero);
  if (!desafio) return falha(404, "desafio-inexistente");

  const existente = (await buscarPartidas(env.DB, sessao.id, data, modo)).get(numero) ?? null;
  // Partida de um dia que já virou só continua se já tinha começado e não terminou.
  if (data !== hoje && existente?.status !== "jogando") return falha(409, "dia-encerrado");

  let acao: Acao;
  if (corpo.dica === true || corpo.pular === true) {
    acao = { tipo: "dica", ordem: ordemDasDicas(`${data}:${modo}:${numero}`) };
  } else {
    const artista = typeof corpo.artista === "string" ? await buscarArtista(env.DB, modo, corpo.artista) : null;
    if (!artista) return falha(400, "artista-desconhecido");
    acao = { tipo: "palpite", artista };
  }

  // Partida em jogo no formato de antes da Dica: recomeça do zero (a gravação ainda confere a antiga).
  const base = existente && existente.status === "jogando" && formatoAntigo(existente) ? novaPartida() : (existente ?? novaPartida());
  const r = aplicar(base, acao, desafio.secreto, modo);
  if (!r.ok) return falha(409, r.erro);
  // aplicar() recusa jogada em partida terminada, então só chega aqui terminando quem ainda jogava: conta uma vez.
  const terminouAgora = r.partida.status !== "jogando";
  const gravou = await salvarPartida(env.DB, sessao.id, data, modo, numero, existente, r.partida, terminouAgora);
  if (!gravou) return falha(409, "jogada-simultanea");
  const resumo = terminouAgora ? (await buscarResumos(env.DB, data, modo)).get(numero) : undefined;
  return json(estadoPublico(desafio, r.partida, resumo), 200, sessao.setCookie);
};
