import { LightbulbIcon, MusicNotesIcon } from "@phosphor-icons/react";
import type { EstadoDesafio } from "../../shared/api";
import type { Modo } from "../../shared/tipos";
import { COLUNAS, rotuloDaColuna } from "../logica/colunas";
import s from "./Grid.module.css";
import { Pista, PistaDica, PistaOculta, PistaVazia } from "./Pista";

/**
 * As cifras: a linha de Dicas fixa no topo (se houver) e os palpites do mais recente para o mais antigo, sem linhas vazias.
 * Pular não gera linha. O que a Dica revelou fica em marca-texto, para nunca parecer um acerto.
 */
export function Grid({ desafio, modo, nomes, novaLinha }: { desafio: EstadoDesafio; modo: Modo; nomes: Map<string, string>; novaLinha: boolean }) {
  const linhas = desafio.tentativas.flatMap((t) => (t.tipo === "palpite" ? [t] : []));
  const dicas = new Map(desafio.tentativas.flatMap((t) => (t.tipo === "dica" && t.coluna !== "inicial" ? [[t.coluna as string, t.valor]] : [])));
  const inicial = desafio.tentativas.find((t) => t.tipo === "dica" && t.coluna === "inicial")?.valor;
  const ultimaJogada = desafio.tentativas.at(-1); // só ela anima
  // Colunas que o jogador já tem verdes em algum palpite: a linha de Dicas não pede "?" nelas.
  const verdes = new Set(linhas.flatMap((l) => l.pistas.filter((p) => p.estado === "exato").map((p) => p.coluna as string)));
  if (linhas.length === 0 && dicas.size === 0 && !inicial) {
    return (
      <div className={s.vazio}>
        <MusicNotesIcon size={30} aria-hidden />
        <p>
          Toque o primeiro player e adivinhe o artista.
          <br />
          Seus palpites aparecem aqui, o mais recente no topo.
        </p>
      </div>
    );
  }
  return (
    <>
      <div className={s.grid}>
        <div className={s.cabecalho} aria-hidden>
          <span>Artista</span>
          {COLUNAS.map((c) => (
            <span key={c}>{rotuloDaColuna(c, modo)}</span>
          ))}
        </div>
        {(dicas.size > 0 || inicial) && (
          <div className={`${s.linha} ${s.dicas}`}>
            <div className={s.nome}>
              <span className={s.rotuloDicas}>
                <LightbulbIcon weight="fill" size={16} aria-hidden /> Dicas
              </span>
              {inicial && (
                <span className={s.inicial}>
                  <span aria-hidden>começa com</span>
                  <b role="img" aria-label={`Começa com ${inicial}`}>{inicial}…</b>
                </span>
              )}
            </div>
            {COLUNAS.map((c) => {
              const rotulo = rotuloDaColuna(c, modo);
              const valor = dicas.get(c);
              if (valor === undefined) {
                if (c === "popularidade") return <PistaVazia key={c} coluna={rotulo} texto="a Dica não revela" motivo="Popularidade: a Dica não revela" />;
                if (verdes.has(c)) return <PistaVazia key={c} coluna={rotulo} texto="já acertou num palpite" motivo={`${rotulo}: já acertada num palpite`} />;
                return <PistaOculta key={c} coluna={rotulo} />;
              }
              const nova = novaLinha && ultimaJogada?.tipo === "dica" && ultimaJogada.coluna === c;
              return <PistaDica key={c} coluna={rotulo} valor={valor} nova={nova} />;
            })}
          </div>
        )}
        {linhas
          .map((l, i) => ({ l, i }))
          .reverse()
          .map(({ l, i }) => {
            const nova = novaLinha && ultimaJogada?.tipo === "palpite" && i === linhas.length - 1;
            return (
              <div className={`${s.linha} ${nova ? s.entrando : ""}`} key={l.artistaId}>
                <div className={s.nome}>
                  <b>{nomes.get(l.artistaId) ?? l.artistaId}</b>
                  <small className="num">{i + 1}º palpite</small>
                </div>
                {COLUNAS.map((c, j) => {
                  // Por coluna, não pela ordem gravada: partidas antigas têm colunas que saíram (Estreia, Parecidos).
                  const p = l.pistas.find((x) => x.coluna === c);
                  return p ? <Pista key={c} pista={p} nova={nova} indice={j} /> : <PistaVazia key={c} coluna={rotuloDaColuna(c, modo)} motivo={`${rotuloDaColuna(c, modo)}: sem pista`} />;
                })}
              </div>
            );
          })}
      </div>
    </>
  );
}
