import { LightbulbIcon, MusicNotesIcon } from "@phosphor-icons/react";
import type { EstadoDesafio } from "../../shared/api";
import type { Modo } from "../../shared/tipos";
import { COLUNAS, rotuloDaColuna } from "../logica/colunas";
import s from "./Grid.module.css";
import { Pista, PistaOculta, PistaVazia } from "./Pista";

/** Grid de Pistas: uma linha de Dicas no topo (se houver) e os palpites, sem linhas vazias. Pular não gera linha. */
export function Grid({ desafio, modo, nomes, novaLinha }: { desafio: EstadoDesafio; modo: Modo; nomes: Map<string, string>; novaLinha: boolean }) {
  const linhas = desafio.tentativas.flatMap((t) => (t.tipo === "palpite" ? [t] : []));
  const dicas = new Map(desafio.tentativas.flatMap((t) => (t.tipo === "dica" && t.coluna !== "inicial" ? [[t.coluna as string, t.valor]] : [])));
  const ultimaDica = desafio.tentativas.at(-1); // a última jogada: só ela anima
  // Colunas que o jogador já tem verdes em algum palpite: a linha de Dicas não pede "?" nelas.
  const verdes = new Set(linhas.flatMap((l) => l.pistas.filter((p) => p.estado === "exato").map((p) => p.coluna as string)));
  if (linhas.length === 0 && dicas.size === 0) {
    return (
      <div className={s.vazio}>
        <MusicNotesIcon size={28} aria-hidden />
        Toque o primeiro player e adivinhe o artista.
        <br />
        Seus palpites aparecem aqui.
      </div>
    );
  }
  return (
    <div className={s.grid}>
      <div className={s.cabecalho} aria-hidden>
        <span>Artista</span>
        {COLUNAS.map((c) => (
          <span key={c}>{rotuloDaColuna(c, modo)}</span>
        ))}
      </div>
      {dicas.size > 0 && (
        <div className={`${s.linha} ${s.dicas}`}>
          <div className={s.nome}>
            <LightbulbIcon weight="fill" size={15} aria-hidden /> Dicas
          </div>
          {COLUNAS.map((c, j) => {
            const valor = dicas.get(c);
            if (valor === undefined) {
              if (c === "popularidade") return <PistaVazia key={c} motivo="Popularidade: a Dica não revela" />;
              if (verdes.has(c)) return <PistaVazia key={c} motivo={`${rotuloDaColuna(c, modo)}: já acertada num palpite`} />;
              return <PistaOculta key={c} coluna={rotuloDaColuna(c, modo)} />;
            }
            const nova = novaLinha && ultimaDica?.tipo === "dica" && ultimaDica.coluna === c;
            return <Pista key={c} pista={{ coluna: c, estado: "exato", valor }} nova={nova} indice={nova ? 0 : j} />;
          })}
        </div>
      )}
      {linhas.map((l, i) => {
        const nova = novaLinha && ultimaDica?.tipo === "palpite" && i === linhas.length - 1;
        return (
          <div className={s.linha} key={l.artistaId}>
            <div className={s.nome}>
              <small>{i + 1}</small>
              {nomes.get(l.artistaId) ?? l.artistaId}
            </div>
            {COLUNAS.map((c, j) => {
              // Por coluna, não pela ordem gravada: partidas antigas têm colunas que saíram (Estreia, Parecidos).
              const p = l.pistas.find((x) => x.coluna === c);
              return p ? <Pista key={c} pista={p} nova={nova} indice={j} /> : <PistaVazia key={c} motivo={`${rotuloDaColuna(c, modo)}: sem pista`} />;
            })}
          </div>
        );
      })}
    </div>
  );
}
