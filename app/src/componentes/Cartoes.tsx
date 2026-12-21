import {
  ArrowRightIcon, ConfettiIcon, ListChecksIcon, MicrophoneStageIcon, PauseIcon, PlayCircleIcon, PlayIcon, ShareNetworkIcon, SmileySadIcon, SquaresFourIcon, UsersThreeIcon,
} from "@phosphor-icons/react";
import type { EstadoDesafio } from "../../shared/api";
import type { Numeros as TNumeros } from "../../shared/numeros";
import { TRECHO_DURACAO_S } from "../../shared/partida";
import type { Modo } from "../../shared/tipos";
import type { Player } from "../hooks/usePlayer";
import type { Estatisticas as TEstatisticas } from "../logica/estatisticas";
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

export function ComoJogar({ modo, onFechar }: { modo: Modo; onFechar: () => void }) {
  const ex = (estado: Parameters<typeof Pista>[0]["pista"]["estado"], valor: string, seta?: "cima", coluna: "decada" | "popularidade" = "decada") => (
    <Pista pequena pista={{ coluna, estado, valor, seta }} />
  );
  return (
    <>
      <div className={s.passos}>
        <div className={s.passo}>
          <PlayCircleIcon weight="fill" size={26} aria-hidden />
          <div><b>Ouça o player.</b> Cada player toca {String(TRECHO_DURACAO_S).replace(".", ",")}s de uma música diferente do mesmo artista.</div>
        </div>
        <div className={s.passo}>
          <MicrophoneStageIcon weight="fill" size={26} aria-hidden />
          <div><b>Adivinhe o artista.</b> Começa pela música mais famosa; cada erro, ou Dica, libera a próxima. São 8 tentativas. Travou? A <b>Dica</b> gasta uma tentativa e revela algo do artista secreto: uma coluna ou, por último, a inicial do nome.</div>
        </div>
        <div className={s.passo}>
          <SquaresFourIcon weight="fill" size={26} aria-hidden />
          <div>
            <b>Leia as pistas.</b> Gênero, {modo === "nacional" ? "Estado" : "País"}, Formação, Década e Popularidade comparam seu palpite com o artista secreto.
            <div className={s.legenda}>
              {ex("exato", "Igual")}
              {ex("proximo", "Perto")}
              {ex("incorreto", "Errado")}
              {ex("proximo", "anos 90", "cima")}
              {ex("incorreto", "Mais popular", "cima", "popularidade")}
            </div>
          </div>
        </div>
      </div>
      <div className={s.rodape}>
        <Botao primario onClick={onFechar}>Bora jogar</Botao>
      </div>
    </>
  );
}
