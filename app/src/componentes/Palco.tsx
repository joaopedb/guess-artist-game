import { LightbulbIcon, LockSimpleIcon, MagnifyingGlassIcon, PauseIcon, PlayIcon, SkipForwardIcon, SparkleIcon, SpeakerSlashIcon } from "@phosphor-icons/react";
import { useState, type KeyboardEvent } from "react";
import type { ArtistaDaLista, EstadoDesafio } from "../../shared/api";
import { temDica } from "../../shared/dicas";
import { TENTATIVAS } from "../../shared/partida";
import type { Modo } from "../../shared/tipos";
import type { Player } from "../hooks/usePlayer";
import { buscar, normalizar } from "../logica/busca";
import { Botao } from "./Botao";
import l from "./Layout.module.css";
import s from "./Palco.module.css";

interface Props {
  desafio: EstadoDesafio;
  modo: Modo;
  artistas: ArtistaDaLista[];
  player: Player;
  ocupado: boolean;
  mensagem: string;
  onPalpite: (artistaId: string) => void;
  onDica: () => void;
  onVerRevelacao: () => void;
}

export function Palco({ desafio, modo, artistas, player, ocupado, mensagem, onPalpite, onDica, onVerRevelacao }: Props) {
  const jogando = desafio.status === "jogando";
  return (
    <section className={`${l.card} ${l.palco}`} aria-label="Palco">
      <div className={l.rotulo}>
        <span>Trechos</span>
        <span>
          <b>{desafio.faixas.length}</b>&nbsp;de {TENTATIVAS}
        </span>
      </div>
      <Pads desafio={desafio} player={player} />
      {jogando ? (
        <CampoPalpite key={desafio.numero + modo} desafio={desafio} modo={modo} artistas={artistas} ocupado={ocupado} onPalpite={onPalpite} onDica={onDica} />
      ) : (
        <Botao primario className={s.reabrir} onClick={onVerRevelacao}>
          <SparkleIcon weight="bold" aria-hidden /> Ver revelação
        </Botao>
      )}
      <div className={s.mensagem} role="status">
        {mensagem}
      </div>
    </section>
  );
}

function Pads({ desafio, player }: { desafio: EstadoDesafio; player: Player }) {
  return (
    <div className={s.pads}>
      {Array.from({ length: TENTATIVAS }, (_, i) => {
        const faixa = desafio.faixas[i];
        const falhou = faixa && player.falhas.has(faixa.preview);
        const tocando = player.tocando?.tipo === "trecho" && player.tocando.indice === i;
        const carregando = player.carregando === i;
        const classe = [s.pad, faixa && !falhou && s.liberado, falhou && s.falhou, tocando && s.tocando, carregando && s.carregando].filter(Boolean).join(" ");
        const Icone = !faixa ? LockSimpleIcon : falhou ? SpeakerSlashIcon : tocando ? PauseIcon : PlayIcon;
        return (
          <button
            key={i}
            className={classe}
            disabled={!faixa}
            aria-label={!faixa ? `Trecho ${i + 1}, bloqueado` : falhou ? `Trecho ${i + 1}, áudio indisponível` : `Tocar trecho ${i + 1}`}
            onClick={() => (tocando ? player.parar() : faixa && player.tocarTrecho(faixa.preview, i))}
          >
            <span className={s.numero}>{i + 1}</span>
            <Icone weight="fill" size={16} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}

function CampoPalpite({ desafio, modo, artistas, ocupado, onPalpite, onDica }: Omit<Props, "player" | "mensagem" | "onVerRevelacao">) {
  const [texto, setTexto] = useState("");
  const [aberto, setAberto] = useState(false);
  const [sel, setSel] = useState(0);
  const tentados = new Set(desafio.tentativas.flatMap((t) => (t.tipo === "palpite" ? [t.artistaId] : [])));
  const opcoes = buscar(artistas, texto);
  const livres = opcoes.map((o, i) => (tentados.has(o.id) ? -1 : i)).filter((i) => i >= 0);
  const atual = livres.includes(sel) ? sel : (livres[0] ?? -1);
  const inicial = desafio.tentativas.find((t) => t.tipo === "dica" && t.coluna === "inicial")?.valor;
  const ultima = desafio.tentativas.length >= TENTATIVAS - 1;
  const comDica = temDica(desafio);

  const enviar = (id?: string) => {
    const exato = artistas.find((a) => normalizar(a.nome) === normalizar(texto));
    const escolhido = id ?? opcoes[atual]?.id ?? exato?.id;
    if (!escolhido || ocupado) return;
    onPalpite(escolhido);
    setTexto("");
    setAberto(false);
  };
  const mover = (dir: number) => {
    if (!livres.length) return;
    const pos = livres.indexOf(atual);
    setSel(livres[(pos + dir + livres.length) % livres.length]!);
  };
  const tecla = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      mover(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      enviar();
    } else if (e.key === "Escape") setAberto(false);
  };

  return (
    <div className={s.palpite}>
      {inicial && (
        <p className={s.inicial}>
          <LightbulbIcon weight="fill" aria-hidden /> Começa com <b>{inicial}</b>
        </p>
      )}
      <div className={s.busca}>
      <label className={s.campo}>
        <MagnifyingGlassIcon size={18} aria-hidden />
        <input
          value={texto}
          placeholder={`Digite um artista ${modo === "nacional" ? "brasileiro" : "internacional"}…`}
          autoComplete="off"
          aria-label="Palpite"
          role="combobox"
          aria-expanded={aberto && texto.length > 0}
          aria-controls="sugestoes"
          onChange={(e) => {
            setTexto(e.target.value);
            setAberto(true);
            setSel(0);
          }}
          onKeyDown={tecla}
          onBlur={() => setTimeout(() => setAberto(false), 120)}
        />
      </label>
      {aberto && texto.trim() && (
        <ul className={s.lista} id="sugestoes" role="listbox">
          {opcoes.length === 0 && <li className={s.nenhum}>Nenhum artista encontrado neste Modo.</li>}
          {opcoes.map((o, i) => (
            <li
              key={o.id}
              role="option"
              aria-selected={i === atual}
              aria-disabled={tentados.has(o.id)}
              onMouseDown={(e) => {
                e.preventDefault();
                if (!tentados.has(o.id)) enviar(o.id);
              }}
            >
              {o.nome}
            </li>
          ))}
        </ul>
      )}
      </div>
      <div className={s.acoes}>
        <Botao primario disabled={ocupado} onClick={() => enviar()}>
          Adivinhar
        </Botao>
        {/* aria-disabled (e não disabled) na última tentativa: o botão continua focável e explica por que não age */}
        <Botao
          disabled={ocupado}
          aria-disabled={ultima || undefined}
          className={ultima ? s.bloqueado : undefined}
          onClick={() => (ultima ? undefined : onDica())}
          aria-describedby={ultima ? "aviso-ultima" : undefined}
        >
          <span className={s.dica}>
            <span>
              {comDica ? "Dica" : "Pular"} {comDica ? <LightbulbIcon weight="bold" aria-hidden /> : <SkipForwardIcon weight="bold" aria-hidden />}
            </span>
            <small>−1 tentativa</small>
          </span>
        </Botao>
      </div>
      {ultima && (
        <p className={s.ultima} id="aviso-ultima">
          Última tentativa: agora só vale palpite!
        </p>
      )}
    </div>
  );
}
