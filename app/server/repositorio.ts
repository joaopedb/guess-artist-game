import type { Partida } from "../shared/partida";
import type { Artista, Formacao, Modo } from "../shared/tipos";
import type { FaixaCompleta } from "../shared/api";
import type { DesafioCompleto } from "./estado";
import type { Resumo } from "../shared/numeros";

type LinhaArtista = { id: string; nome: string; estreia: number; origem: string; formacao: Formacao; genero: string };
const comoArtista = (l: LinhaArtista): Artista => ({ id: l.id, nome: l.nome, estreia: l.estreia, origem: l.origem, formacao: l.formacao, genero: l.genero });

export async function buscarArtista(db: D1Database, modo: Modo, id: string): Promise<Artista | null> {
  const l = await db.prepare("SELECT id, nome, estreia, origem, formacao, genero FROM artistas WHERE modo = ? AND id = ?").bind(modo, id).first<LinhaArtista>();
  return l ? comoArtista(l) : null;
}

export async function buscarDesafios(db: D1Database, data: string, modo: Modo): Promise<DesafioCompleto[]> {
  const { results } = await db
    .prepare(
      `SELECT d.numero, d.faixas, d.cor, a.id, a.nome, a.estreia, a.origem, a.formacao, a.genero
         FROM desafios d JOIN artistas a ON a.modo = d.modo AND a.id = d.artista_id
        WHERE d.data = ? AND d.modo = ? ORDER BY d.numero`,
    )
    .bind(data, modo)
    .all<LinhaArtista & { numero: number; faixas: string; cor: string | null }>();
  return results.map((l) => ({
    data,
    modo,
    numero: l.numero,
    secreto: comoArtista(l),
    faixas: JSON.parse(l.faixas) as FaixaCompleta[],
    cor: l.cor,
  }));
}

/** Passos na Rede de semelhança: 0 = o próprio; null = 3 ou mais, ou sem ligação. */
export async function distancia(db: D1Database, modo: Modo, de: string, ate: string): Promise<number | null> {
  if (de === ate) return 0;
  const l = await db.prepare("SELECT passos FROM distancias WHERE modo = ? AND origem_id = ? AND destino_id = ?").bind(modo, de, ate).first<{ passos: number }>();
  return l?.passos ?? null;
}

export async function buscarPartidas(db: D1Database, sessao: string, data: string, modo: Modo): Promise<Map<number, Partida>> {
  const { results } = await db
    .prepare("SELECT numero, status, tentativas FROM partidas WHERE sessao = ? AND data = ? AND modo = ?")
    .bind(sessao, data, modo)
    .all<{ numero: number; status: Partida["status"]; tentativas: string }>();
  return new Map(results.map((l) => [l.numero, { status: l.status, tentativas: JSON.parse(l.tentativas) }]));
}

export async function buscarResumos(db: D1Database, data: string, modo: Modo): Promise<Map<number, Resumo>> {
  const { results } = await db
    .prepare("SELECT numero, jogaram, acertaram, soma_tentativas FROM resumos WHERE data = ? AND modo = ?")
    .bind(data, modo)
    .all<{ numero: number; jogaram: number; acertaram: number; soma_tentativas: number }>();
  return new Map(results.map((l) => [l.numero, { jogaram: l.jogaram, acertaram: l.acertaram, somaTentativas: l.soma_tentativas }]));
}

/** Salva a partida e, se ela acabou de terminar, soma no Resumo do Desafio, numa transação só.
 *  Concorrência otimista: só grava se a partida no banco ainda é a `anterior` (null = ainda não existia).
 *  Devolve false quando outra jogada chegou antes; nesse caso nada muda, nem o Resumo. */
export async function salvarPartida(
  db: D1Database, sessao: string, data: string, modo: Modo, numero: number,
  anterior: Partida | null, p: Partida, terminouAgora = false,
): Promise<boolean> {
  const agora = new Date().toISOString();
  const tentativas = JSON.stringify(p.tentativas);
  const gravar = anterior
    ? db
        .prepare(
          `UPDATE partidas SET status = ?, tentativas = ?, atualizada = ?
           WHERE sessao = ? AND data = ? AND modo = ? AND numero = ? AND status = 'jogando' AND json_array_length(tentativas) = ?`,
        )
        .bind(p.status, tentativas, agora, sessao, data, modo, numero, anterior.tentativas.length)
    : db
        .prepare(
          `INSERT INTO partidas (sessao, data, modo, numero, status, tentativas, atualizada) VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT (sessao, data, modo, numero) DO NOTHING`,
        )
        .bind(sessao, data, modo, numero, p.status, tentativas, agora);
  const comandos = [gravar];
  if (terminouAgora) {
    const venceu = p.status === "venceu";
    // changes() = linhas alteradas pelo comando anterior do lote: só soma se a partida foi mesmo gravada.
    comandos.push(
      db
        .prepare(
          `INSERT INTO resumos (data, modo, numero, jogaram, acertaram, soma_tentativas) SELECT ?, ?, ?, 1, ?, ? WHERE changes() = 1
           ON CONFLICT (data, modo, numero) DO UPDATE SET jogaram = jogaram + 1, acertaram = acertaram + excluded.acertaram,
             soma_tentativas = soma_tentativas + excluded.soma_tentativas`,
        )
        .bind(data, modo, numero, venceu ? 1 : 0, venceu ? p.tentativas.length : 0),
    );
  }
  const [resultado] = await db.batch(comandos);
  return resultado!.meta.changes === 1;
}
