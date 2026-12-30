import {
  ArrowRightIcon, ConfettiIcon, ListChecksIcon, PauseIcon, PlayIcon, ShareNetworkIcon, SmileySadIcon, UsersThreeIcon,
} from "@phosphor-icons/react";
import type { EstadoDesafio } from "../../shared/api";
import type { Pista as TPista } from "../../shared/tipos";
import type { Numeros as TNumeros } from "../../shared/numeros";
import type { Modo } from "../../shared/tipos";
import type { Player } from "../hooks/usePlayer";
import type { Estatisticas as TEstatisticas } from "../logica/estatisticas";
import { rotuloDaColuna } from "../logica/colunas";
import { placarTexto } from "../logica/resumo";
import { Botao } from "./Botao";
import s from "./Cartoes.module.css";
import { Pista } from "./Pista";

export function Revelacao({ desafio, player, proximo, onProximo }: { desafio: EstadoDesafio; player: Player; proximo: "desafio" | "resumo"; onProximo: () => void }) {
  const r = desafio.revelacao;
  if (!r) return null;
  const venceu = desafio.status === "venceu";
  return (
    <>
      <div className={s.heroi}>
        <img src={r.capa} alt={`Capa de ${r.artista.nome}`} />
        <div>
          <p className={s.artista}>{r.artista.nome}</p>
          <div className={`${s.resultado} ${venceu ? s.venceu : s.perdeu}`}>
            {venceu ? <ConfettiIcon weight="bold" aria-hidden /> : <SmileySadIcon weight="bold" aria-hidden />}
            {venceu ? `Acertou em ${placarTexto({ status: "venceu", tentativas: desafio.tentativas.length })}!` : "Não foi dessa vez"}
          </div>
        </div>
      </div>
      <div className={s.rotulo}>
        <span>As 8 faixas</span>
        <span>30s cada</span>
      </div>
      <div className={s.faixas}>
        {r.faixas.map((f, i) => {
          const tocando = player.tocando?.tipo === "inteira" && player.tocando.indice === i;
          return (
            <button key={f.preview} className={s.faixa} aria-pressed={tocando} onClick={() => (tocando ? player.parar() : player.tocarInteira(f.preview, i))}>
              <span className={s.play}>{tocando ? <PauseIcon weight="fill" aria-hidden /> : <PlayIcon weight="fill" aria-hidden />}</span>
              <span className={s.indice}>{i + 1}</span>
              <span>{f.titulo}</span>
            </button>
          );
        })}
      </div>
      <p className={s.global}>
        <UsersThreeIcon weight="bold" aria-hidden />
        {textoDosNumeros(r.numeros)}
      </p>
      <div className={s.rodape}>
        <Botao primario onClick={onProximo}>
          {proximo === "resumo" ? (
            <>
              <ListChecksIcon weight="bold" aria-hidden /> Ver resumo do dia
            </>
          ) : (
            <>
              Próximo desafio <ArrowRightIcon weight="bold" aria-hidden />
            </>
          )}
        </Botao>
      </div>
    </>
  );
}

/** "X% acertaram hoje · média de N tentativas"; com poucas pessoas, só diz que é dos primeiros. */
function textoDosNumeros(n: TNumeros): string {
  if (n.poucos) return "Você está entre os primeiros a jogar este desafio hoje";
  const media = n.mediaTentativas === null ? "" : ` · média de ${n.mediaTentativas.toLocaleString("pt-BR")} tentativas`;
  return `${n.porcentagem}% acertaram hoje${media}`;
}

export function Numeros({ e, minha }: { e: TEstatisticas; minha?: number }) {
  const maior = Math.max(1, ...e.distribuicao);
  return (
    <>
      <div className={s.numeros}>
        <div><b>{e.jogos}</b><span>jogos</span></div>
        <div><b>{e.percentualVitorias}%</b><span>vitórias</span></div>
        <div><b>{e.sequenciaAtual}</b><span>sequência</span></div>
        <div><b>{e.maiorSequencia}</b><span>maior seq.</span></div>
      </div>
      <div className={s.distribuicao}>
        {e.distribuicao.map((v, i) => (
          <div key={i}>
            {i + 1}
            <span className={minha === i + 1 ? s.minha : undefined} style={{ width: `${8 + (92 * v) / maior}%` }}>{v}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export function ResumoDoDia(props: {
  desafios: EstadoDesafio[];
  nomeModo: string;
  estatisticas: TEstatisticas;
  outroModo: { nome: string; onJogar: () => void } | null;
  onCompartilhar: () => void;
}) {
  return (
    <>
      <div className={s.placares}>
        {props.desafios.map((d) => (
          <div key={d.numero} className={`${s.placar} ${d.status === "venceu" ? s.venceu : s.perdeu}`}>
            <span>Desafio {d.numero} · {d.revelacao?.artista.nome}</span>
            <b>{placarTexto({ status: d.status === "venceu" ? "venceu" : "perdeu", tentativas: d.tentativas.length })}</b>
          </div>
        ))}
      </div>
      <div className={s.rotulo}><span>Estatísticas · {props.nomeModo}</span></div>
      <Numeros e={props.estatisticas} />
      <div className={s.rodape}>
        <Botao primario onClick={props.onCompartilhar}>
          <ShareNetworkIcon weight="bold" aria-hidden /> Compartilhar
        </Botao>
        {props.outroModo && (
          <Botao onClick={props.outroModo.onJogar}>
            Jogar o {props.outroModo.nome} <ArrowRightIcon weight="bold" aria-hidden />
          </Botao>
        )}
      </div>
    </>
  );
}

/** Exemplo do modal Como jogar: um palpite inventado, anotado coluna a coluna como cifra sobre a letra. Não tem relação com o artista do dia. */
const EXEMPLO: Record<Modo, { palpite: string; pistas: { pista: TPista; nota: string }[] }> = {
  nacional: {
    palpite: "Caetano Veloso",
    pistas: [
      { pista: { coluna: "genero", estado: "exato", valor: "MPB" }, nota: "mesmo gênero" },
      { pista: { coluna: "origem", estado: "proximo", valor: "BA" }, nota: "mesma região" },
      { pista: { coluna: "formacao", estado: "incorreto", valor: "Solo" }, nota: "não é solo" },
      { pista: { coluna: "decada", estado: "proximo", valor: "anos 60", seta: "cima" }, nota: "estreou na década seguinte" },
      { pista: { coluna: "popularidade", estado: "incorreto", valor: "Mais popular", seta: "cima" }, nota: "tem bem mais fãs" },
    ],
  },
  internacional: {
    palpite: "Coldplay",
    pistas: [
      { pista: { coluna: "genero", estado: "exato", valor: "Rock" }, nota: "mesmo gênero" },
      { pista: { coluna: "origem", estado: "proximo", valor: "Reino Unido" }, nota: "mesmo continente" },
      { pista: { coluna: "formacao", estado: "incorreto", valor: "Banda" }, nota: "não é banda" },
      { pista: { coluna: "decada", estado: "proximo", valor: "anos 90", seta: "cima" }, nota: "estreou na década seguinte" },
      { pista: { coluna: "popularidade", estado: "incorreto", valor: "Menos popular", seta: "baixo" }, nota: "tem bem menos fãs" },
    ],
  },
};

export function ComoJogar({ modo, onFechar }: { modo: Modo; onFechar: () => void }) {
  const exemplo = EXEMPLO[modo];
  return (
    <>
      <p className={s.lide}>
        Toque o trecho e digite quem você acha que canta. Cada palpite errado libera mais um trecho, de uma música menos conhecida, e mostra o quanto você chegou perto:
      </p>
      <figure className={s.exemplo}>
        <figcaption>Palpite: <b>{exemplo.palpite}</b></figcaption>
        <div className={s.anotado}>
          {exemplo.pistas.map(({ pista, nota }) => (
            <div key={pista.coluna} className={s.coluna}>
              <span className={s.cabeca}>{rotuloDaColuna(pista.coluna, modo)}</span>
              <Pista pista={pista} />
              <span className={s.nota}>{nota}</span>
            </div>
          ))}
        </div>
      </figure>
      <p className={s.fecho}>
        São 8 tentativas. Travou? A <b>Dica</b> gasta uma tentativa e revela uma coluna do artista secreto e, no fim, a inicial do nome. Na última tentativa, ou você palpita ou <b>Desiste</b>.
      </p>
      <div className={s.rodape}>
        <Botao primario onClick={onFechar}>Bora jogar</Botao>
      </div>
    </>
  );
}
