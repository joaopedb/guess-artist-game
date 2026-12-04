import { ChartBarIcon, FlagIcon, GlobeHemisphereWestIcon, QuestionIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ArtistaDaLista, EstadoDesafio, EstadoDia } from "../shared/api";
import { diaDoJogo } from "../shared/dia";
import type { Modo } from "../shared/tipos";
import { ComoJogar, Numeros, ResumoDoDia, Revelacao } from "./componentes/Cartoes";
import { Dialogo } from "./componentes/Dialogo";
import { Grid } from "./componentes/Grid";
import l from "./componentes/Layout.module.css";
import { Palco } from "./componentes/Palco";
import { usePlayer } from "./hooks/usePlayer";
import { buscarArtistas, buscarDia, jogar, mensagemDeErro, type Jogada } from "./logica/api";
import { carregarHistorico, primeiraVisita, registrarDia } from "./logica/armazenamento";
import { calcularEstatisticas } from "./logica/estatisticas";
import { resumoDoDia } from "./logica/resumo";

const MODOS: Modo[] = ["nacional", "internacional"];
const NOME: Record<Modo, string> = { nacional: "Nacional", internacional: "Internacional" };
type Card = "revelacao" | "resumo" | "estatisticas" | "como-jogar" | null;

const terminou = (d: EstadoDesafio) => d.status !== "jogando";

export function App() {
  const [modo, setModo] = useState<Modo>("nacional");
  const [dias, setDias] = useState<Partial<Record<Modo, EstadoDia>>>({});
  const [artistas, setArtistas] = useState<Partial<Record<Modo, ArtistaDaLista[]>>>({});
  const [numero, setNumero] = useState<Record<Modo, number>>({ nacional: 1, internacional: 1 });
  const [card, setCard] = useState<Card>(null);
  const [mensagem, setMensagem] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [novaLinha, setNovaLinha] = useState(false);
  const [aviso, setAviso] = useState("");
  const [erroGeral, setErroGeral] = useState("");
  const estouro = useRef<HTMLDivElement>(null);
  const player = usePlayer();

  // Carrega os dois Modos de uma vez: o resumo do dia precisa saber se o outro já foi jogado.
  useEffect(() => {
    for (const m of MODOS) {
      buscarDia(m)
        .then((dia) => {
          registrarDia(dia);
          setDias((d) => ({ ...d, [m]: dia }));
          setNumero((n) => ({ ...n, [m]: primeiroAberto(dia) }));
        })
        .catch((e) => setErroGeral(mensagemDeErro(e)));
      buscarArtistas(m)
        .then((lista) => setArtistas((a) => ({ ...a, [m]: lista })))
        .catch(() => setErroGeral("Não deu para carregar a lista de artistas."));
    }
    if (primeiraVisita()) setCard("como-jogar");
  }, []);

  const dia = dias[modo];
  const desafio = dia?.desafios.find((d) => d.numero === numero[modo]);
  const nomes = useMemo(() => new Map((artistas[modo] ?? []).map((a) => [a.id, a.nome])), [artistas, modo]);

  // Luz de palco: cor da capa na revelação; magenta durante o jogo.
  useEffect(() => {
    const raiz = document.documentElement.style;
    const cor = desafio && terminou(desafio) ? desafio.revelacao?.cor : null;
    if (cor) {
      raiz.setProperty("--stage-a", cor);
      raiz.setProperty("--stage-b", `color-mix(in oklch, ${cor} 60%, var(--accent2))`);
    } else {
      raiz.removeProperty("--stage-a");
      raiz.removeProperty("--stage-b");
    }
  }, [desafio]);

  const trocarModo = (m: Modo) => {
    player.parar();
    setModo(m);
    setMensagem("");
    setNovaLinha(false);
  };
  const escolherDesafio = (n: number) => {
    player.parar();
    setNumero((x) => ({ ...x, [modo]: n }));
    setMensagem("");
    setNovaLinha(false);
  };

  const enviar = useCallback(
    async (jogada: Jogada) => {
      if (!dia || !desafio) return;
      setOcupado(true);
      setMensagem("");
      try {
        const atualizado = await jogar(jogada);
        const novoDia = { ...dia, desafios: dia.desafios.map((d) => (d.numero === atualizado.numero ? atualizado : d)) };
        setDias((d) => ({ ...d, [dia.modo]: novoDia }));
        setNovaLinha("artista" in jogada);
        if (terminou(atualizado)) {
          registrarDia(novoDia);
          player.parar();
          if (atualizado.status === "venceu") {
            const e = estouro.current;
            e?.classList.remove("ativo");
            void e?.offsetWidth;
            e?.classList.add("ativo");
          }
          setTimeout(() => setCard("revelacao"), atualizado.status === "venceu" ? 700 : 300);
        } else {
          const n = atualizado.faixas.length;
          setMensagem("artista" in jogada ? `Errou! Trecho ${n} liberado.` : `Pulou. Trecho ${n} liberado.`);
          const proxima = atualizado.faixas[n - 1];
          if (proxima) player.tocarTrecho(proxima.preview, n - 1);
        }
      } catch (e) {
        setMensagem(mensagemDeErro(e));
      } finally {
        setOcupado(false);
      }
    },
    [dia, desafio, player],
  );

  if (erroGeral && !dia) return <Moldura onAjuda={() => setCard("como-jogar")} onEstatisticas={() => {}}><p className={l.carregando}>{erroGeral}</p></Moldura>;

  const proximoAberto = dia?.desafios.find((d) => d.numero !== numero[modo] && !terminou(d));
  const outro: Modo = modo === "nacional" ? "internacional" : "nacional";
  const outroAberto = dias[outro]?.desafios.some((d) => !terminou(d));
  const estatisticas = calcularEstatisticas(carregarHistorico(modo), dia?.data ?? diaDoJogo(new Date()));

  const compartilhar = async () => {
    if (!dia) return;
    const texto = resumoDoDia(modo, dia.data, dia.desafios.filter(terminou).map((d) => ({ numero: d.numero, status: d.status as "venceu" | "perdeu", tentativas: d.tentativas.length })), location.origin);
    // No celular, abre o menu de compartilhar do sistema (WhatsApp etc.); no computador, copia.
    const celular = matchMedia("(pointer: coarse)").matches;
    if (celular && navigator.share) {
      try {
        await navigator.share({ text: texto });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // a pessoa fechou o menu
      }
    }
    try {
      await navigator.clipboard.writeText(texto);
      setAviso("Resumo copiado!");
    } catch {
      setAviso("Não deu para copiar automaticamente.");
    }
    setTimeout(() => setAviso(""), 1800);
  };

  return (
    <Moldura onAjuda={() => setCard("como-jogar")} onEstatisticas={() => setCard("estatisticas")}>
      <nav className={l.abas} aria-label="Modo">
        {MODOS.map((m) => {
          const Icone = m === "nacional" ? FlagIcon : GlobeHemisphereWestIcon;
          return (
            <button key={m} aria-current={m === modo} onClick={() => trocarModo(m)}>
              <Icone weight="bold" aria-hidden />
              {NOME[m]}
            </button>
          );
        })}
      </nav>
      <div className={l.painel}>
        <div className={l.painelTopo}>
          <nav className={l.seg} aria-label="Desafio">
            {[1, 2, 3].map((n) => (
              <button key={n} aria-current={n === numero[modo]} onClick={() => escolherDesafio(n)}>
                Desafio {n}
              </button>
            ))}
          </nav>
        </div>
        {!dia || !desafio ? (
          <p className={l.carregando}>Carregando…</p>
        ) : (
          <main className={l.tabuleiro}>
            <Palco
              desafio={desafio}
              modo={modo}
              artistas={artistas[modo] ?? []}
              player={player}
              ocupado={ocupado}
              mensagem={mensagem}
              onPalpite={(artista) => enviar({ data: dia.data, modo, desafio: desafio.numero, artista })}
              onPular={() => enviar({ data: dia.data, modo, desafio: desafio.numero, pular: true })}
              onVerRevelacao={() => setCard("revelacao")}
            />
            <section className={l.card} aria-label="Palpites">
              <div className={l.rotulo}>
                <span>Palpites</span>
              </div>
              <Grid desafio={desafio} modo={modo} nomes={nomes} novaLinha={novaLinha} />
            </section>
          </main>
        )}
      </div>

      <Dialogo aberto={card === "revelacao" && !!desafio?.revelacao} titulo={`${NOME[modo]} · Desafio ${numero[modo]}`} onFechar={() => { player.parar(); setCard(null); }}>
        {desafio && (
          <Revelacao
            desafio={desafio}
            player={player}
            proximo={proximoAberto ? "desafio" : "resumo"}
            onProximo={() => {
              player.parar();
              if (proximoAberto) {
                setCard(null);
                escolherDesafio(proximoAberto.numero);
              } else setCard("resumo");
            }}
          />
        )}
      </Dialogo>
      <Dialogo aberto={card === "resumo" && !!dia} titulo={`Resumo do dia · ${NOME[modo]}`} onFechar={() => setCard(null)}>
        {dia && (
          <ResumoDoDia
            desafios={dia.desafios}
            nomeModo={NOME[modo]}
            estatisticas={estatisticas}
            onCompartilhar={compartilhar}
            outroModo={outroAberto ? { nome: NOME[outro], onJogar: () => { setCard(null); trocarModo(outro); } } : null}
          />
        )}
      </Dialogo>
      <Dialogo aberto={card === "estatisticas"} titulo={`Estatísticas · ${NOME[modo]}`} onFechar={() => setCard(null)}>
        <Numeros e={estatisticas} minha={desafio?.status === "venceu" ? desafio.tentativas.length : undefined} />
      </Dialogo>
      <Dialogo aberto={card === "como-jogar"} titulo="Como jogar" onFechar={() => setCard(null)}>
        <ComoJogar modo={modo} onFechar={() => setCard(null)} />
      </Dialogo>
      <div className="estouro" ref={estouro} aria-hidden />
      {aviso && <div className="aviso" role="status">{aviso}</div>}
    </Moldura>
  );
}

function primeiroAberto(dia: EstadoDia): number {
  return dia.desafios.find((d) => !terminou(d))?.numero ?? 1;
}

function Moldura({ children, onAjuda, onEstatisticas }: { children: React.ReactNode; onAjuda: () => void; onEstatisticas: () => void }) {
  return (
    <>
      <div className="luz-de-palco" aria-hidden />
      <div className={l.wrap}>
        <header className={l.topo}>
          <h1 className={l.logo}>
            WHO<span>SING</span>
          </h1>
          <div className={l.icones}>
            <button className={l.icone} aria-label="Como jogar" onClick={onAjuda}>
              <QuestionIcon size={20} aria-hidden />
            </button>
            <button className={l.icone} aria-label="Estatísticas" onClick={onEstatisticas}>
              <ChartBarIcon size={20} aria-hidden />
            </button>
          </div>
        </header>
        {children}
      </div>
    </>
  );
}
