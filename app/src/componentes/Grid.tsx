import { MusicNotesIcon } from "@phosphor-icons/react";
import type { EstadoDesafio } from "../../shared/api";
import type { Modo } from "../../shared/tipos";
import s from "./Grid.module.css";
import { Pista } from "./Pista";

/** Grid de Pistas: só acumula os palpites, sem linhas vazias; Pular não gera linha. */
export function Grid({ desafio, modo, nomes, novaLinha }: { desafio: EstadoDesafio; modo: Modo; nomes: Map<string, string>; novaLinha: boolean }) {
  const linhas = desafio.tentativas.flatMap((t) => (t.tipo === "palpite" ? [t] : []));
  if (linhas.length === 0) {
    return (
      <div className={s.vazio}>
        <MusicNotesIcon size={28} aria-hidden />
        Toque o primeiro pad e chute o artista.
        <br />
        Seus palpites aparecem aqui.
      </div>
    );
  }
  return (
    <div className={s.grid}>
      <div className={s.cabecalho} aria-hidden>
        <span>Artista</span>
        <span>Estreia</span>
        <span>{modo === "nacional" ? "Estado" : "País"}</span>
        <span>Formação</span>
        <span>Gênero</span>
        <span>Parecidos</span>
      </div>
      {linhas.map((l, i) => {
        const nova = novaLinha && i === linhas.length - 1;
        return (
          <div className={s.linha} key={l.artistaId}>
            <div className={s.nome}>
              <small>{i + 1}</small>
              {nomes.get(l.artistaId) ?? l.artistaId}
            </div>
            {l.pistas.map((p, j) => (
              <Pista key={p.coluna} pista={p} nova={nova} indice={j} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
