import { FlagIcon, LightbulbIcon, LockSimpleIcon, MagnifyingGlassIcon, PauseIcon, PlayIcon, SkipForwardIcon, SparkleIcon, SpeakerSlashIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { ArtistaDaLista, EstadoDesafio } from "../../shared/api";
import { temDica } from "../../shared/dicas";
import { TENTATIVAS, TRECHO_DURACAO_S } from "../../shared/partida";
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
  /** Erro da jogada: fica visível. */
  aviso: string;
  onPalpite: (artistaId: string) => void;
  onDica: () => void;
  onDesistir: () => void;
  onVerRevelacao: () => void;
}

export function Palco({ desafio, modo, artistas, player, ocupado, mensagem, aviso, onPalpite, onDica, onDesistir, onVerRevelacao }: Props) {
  const jogando = desafio.status === "jogando";
  useAtalhos(desafio, player);
  return (
    <section className={`${l.card} ${l.palco}`} aria-labelledby="titulo-trechos">
      <h2 id="titulo-trechos" className="oculto">Os trechos</h2>
      <TocandoAgora desafio={desafio} player={player} />
      <Pads desafio={desafio} player={player} />
      {jogando ? (
        <CampoPalpite key={desafio.numero + modo} desafio={desafio} modo={modo} artistas={artistas} ocupado={ocupado} onPalpite={onPalpite} onDica={onDica} onDesistir={onDesistir} />
      ) : (
        <Botao primario className={s.reabrir} onClick={onVerRevelacao}>
          <SparkleIcon weight="bold" aria-hidden /> Ver revelação
        </Botao>
      )}
      {/* o que a jogada fez: só para o leitor de tela (a tela já mostra a nova linha e o trecho liberado) */}
      <div className="oculto" role="status">
        {mensagem}
      </div>
      {aviso && (
        <p className={s.aviso} role="alert">
          <WarningCircleIcon weight="bold" size={18} aria-hidden /> {aviso}
        </p>
      )}
    </section>
  );
}

/** Trecho em destaque: o que está tocando ou, parado, o último liberado. */
function trechoAtual(desafio: EstadoDesafio, player: Player): number {
  return player.tocando?.tipo === "trecho" ? player.tocando.indice : desafio.faixas.length - 1;
}

function alternar(desafio: EstadoDesafio, player: Player, i: number) {
  const faixa = desafio.faixas[i];
  if (!faixa) return;
  const tocando = player.tocando?.tipo === "trecho" && player.tocando.indice === i;
  if (tocando) player.parar();
  else player.tocarTrecho(faixa.preview, i);
}

/** Espaço toca/para o trecho atual; 1–8 tocam o trecho liberado com esse número. Fora de campos de texto e de botões. */
function useAtalhos(desafio: EstadoDesafio, player: Player) {
  const ref = useRef({ desafio, player });
  ref.current = { desafio, player };
  useEffect(() => {
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      const alvo = e.target as HTMLElement;
      if (alvo.closest("input, textarea, select, button, a, [role=combobox]")) return;
      const { desafio, player } = ref.current;
      if (e.key === " ") {
        e.preventDefault();
        alternar(desafio, player, trechoAtual(desafio, player));
      } else if (/^[1-8]$/.test(e.key)) {
        alternar(desafio, player, Number(e.key) - 1);
      }
    };
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, []);
}

function TocandoAgora({ desafio, player }: { desafio: EstadoDesafio; player: Player }) {
  const i = trechoAtual(desafio, player);
  const faixa = desafio.faixas[i];
  const tocando = player.tocando?.tipo === "trecho" && player.tocando.indice === i;
  const carregando = player.carregando === i;
  const falhou = faixa && player.falhas.has(faixa.preview);
  const linha = falhou ? "Áudio indisponível. Tente outro trecho." : carregando ? "Carregando…" : "";
  return (
    <div className={`${s.tocando} ${tocando ? s.ativo : ""}`}>
      <button className={s.play} aria-label={tocando ? `Parar trecho ${i + 1}` : `Tocar trecho ${i + 1}`} onClick={() => alternar(desafio, player, i)} disabled={!faixa}>
        {tocando ? <PauseIcon weight="fill" size={26} aria-hidden /> : <PlayIcon weight="fill" size={26} aria-hidden />}
      </button>
      <div>
        <strong>Trecho {i + 1}</strong>
        {linha && <p>{linha}</p>}
        <div className={s.barra} aria-hidden>
          {/* a key reinicia a barra a cada play */}
          {tocando && <i key={`${i}-${desafio.faixas.length}`} style={{ animationDuration: `${TRECHO_DURACAO_S}s` }} />}
        </div>
      </div>
    </div>
  );
}

/** Diagramas de acorde dos pads: decoração da revistinha, iguais em todo Desafio (não são pista). */
const FORMAS = [[0, 3, 2, 0, 1, 0], [3, 2, 0, 0, 0, 3], [0, 0, 2, 2, 1, 0], [0, 2, 2, 1, 0, 0], [1, 3, 3, 2, 1, 1], [0, 0, 2, 2, 2, 0], [2, 0, 0, 2, 3, 2], [0, 2, 2, 0, 0, 0]];

function Acorde({ forma }: { forma: number[] }) {
  return (
    <svg className={s.acorde} viewBox="0 0 50 56" aria-hidden>
      <rect x="5" y="4" width="40" height="3" rx="1" stroke="none" />
      {forma.map((_, c) => <line key={`c${c}`} x1={5 + c * 8} y1="6" x2={5 + c * 8} y2="54" strokeWidth="1.2" />)}
      {[1, 2, 3, 4].map((k) => <line key={`k${k}`} x1="5" y1={6 + k * 12} x2="45" y2={6 + k * 12} strokeWidth="1" />)}
      {forma.map((casa, c) => (casa ? <circle key={`d${c}`} cx={5 + c * 8} cy={casa * 12} r="3.4" stroke="none" /> : null))}
    </svg>
  );
}

function Pads({ desafio, player }: { desafio: EstadoDesafio; player: Player }) {
  const ultimo = desafio.faixas.length - 1;
  return (
    <div className={s.pads}>
      {Array.from({ length: TENTATIVAS }, (_, i) => {
        const faixa = desafio.faixas[i];
        const falhou = faixa && player.falhas.has(faixa.preview);
        const tocando = player.tocando?.tipo === "trecho" && player.tocando.indice === i;
        const carregando = player.carregando === i;
        const novo = i === ultimo && i > 0 && desafio.status === "jogando";
        const classe = [s.pad, !faixa && s.trancado, falhou && s.falhou, tocando && s.tocandoPad, carregando && s.carregando, i === ultimo && s.atual].filter(Boolean).join(" ");
        return (
          <button
            key={i}
            className={classe}
            disabled={!faixa}
            aria-pressed={faixa ? tocando : undefined}
            aria-label={!faixa ? `Trecho ${i + 1}, bloqueado` : falhou ? `Trecho ${i + 1}, áudio indisponível` : `Tocar trecho ${i + 1}`}
            onClick={() => alternar(desafio, player, i)}
          >
            <Acorde forma={FORMAS[i]!} />
            <span className={s.numero}>
              {!faixa && <LockSimpleIcon weight="bold" size={15} aria-hidden />}
              {falhou && <SpeakerSlashIcon weight="bold" size={15} aria-hidden />}
              {i + 1}
            </span>
            {novo && !tocando && <span className={s.novo}>novo</span>}
          </button>
        );
      })}
    </div>
  );
}

function CampoPalpite({ desafio, modo, artistas, ocupado, onPalpite, onDica, onDesistir }: Omit<Props, "player" | "mensagem" | "aviso" | "onVerRevelacao">) {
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
  // Desistir pede um segundo toque: o primeiro só arma o botão por alguns segundos.
  const [confirmando, setConfirmando] = useState(false);
  useEffect(() => {
    if (!confirmando) return;
    const t = setTimeout(() => setConfirmando(false), 4000);
    return () => clearTimeout(t);
  }, [confirmando]);
  const desistir = () => {
    if (ocupado) return;
    if (!confirmando) return setConfirmando(true);
    setConfirmando(false);
    onDesistir();
  };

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
      <p className={s.pergunta} aria-hidden>Quem canta?</p>
      <div className={s.busca}>
        <label className={s.campo}>
          <MagnifyingGlassIcon size={20} aria-hidden />
          {inicial && (
            <span className={s.inicial} id="inicial-dica" title={`Dica: começa com ${inicial}`}>
              <span className="oculto">Dica: começa com </span>
              {inicial}…
            </span>
          )}
          <input
            aria-describedby={inicial ? "inicial-dica" : undefined}
            value={texto}
            // com o lembrete da inicial no campo, o texto encurta para caber no celular
            placeholder={inicial ? "Digite um artista…" : `Digite um artista ${modo === "nacional" ? "brasileiro" : "internacional"}…`}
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
        {/* aria-disabled (e não disabled) enquanto envia: o foco fica no botão em vez de cair para o topo da página */}
        <Botao primario aria-disabled={ocupado || undefined} onClick={() => enviar()}>
          Adivinhar
        </Botao>
        {ultima ? (
          // Na última tentativa a Dica não vale (perderia sem chance de palpite): o lugar dela é do Desistir.
          <Botao aria-disabled={ocupado || undefined} className={`${s.dica} ${confirmando ? s.confirmando : ""}`} onClick={desistir} aria-describedby="aviso-ultima">
            <FlagIcon weight="bold" size={20} aria-hidden />
            <span>
              <b>{confirmando ? "Confirmar?" : "Desistir"}</b>
              {confirmando && <span className="oculto">: toque de novo para desistir e perder este Desafio</span>}
            </span>
          </Botao>
        ) : (
          <Botao aria-disabled={ocupado || undefined} className={s.dica} onClick={() => (ocupado ? undefined : onDica())}>
            {comDica ? <LightbulbIcon weight="bold" size={20} aria-hidden /> : <SkipForwardIcon weight="bold" size={20} aria-hidden />}
            <span>
              <b>{comDica ? "Dica" : "Pular"}</b>
              <span className="oculto">, gasta 1 tentativa</span>
            </span>
          </Botao>
        )}
      </div>
      {ultima && (
        <p className={s.ultima} id="aviso-ultima">
          Última tentativa: dê um palpite ou desista.
        </p>
      )}
    </div>
  );
}
