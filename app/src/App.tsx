import { ChartBarIcon, FlagIcon, GlobeHemisphereWestIcon, MoonIcon, QuestionIcon, SunIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { diaDoJogo } from "../shared/dia";
import { MODOS, type Modo } from "../shared/tipos";
import { ComoJogar, Numeros, ResumoDoDia, Revelacao } from "./componentes/Cartoes";
import { Dialogo } from "./componentes/Dialogo";
import { Grid } from "./componentes/Grid";
import l from "./componentes/Layout.module.css";
import { Menu } from "./componentes/Menu";
import { Palco } from "./componentes/Palco";
import { useDia } from "./hooks/useDia";
import { useNavegacao } from "./hooks/useNavegacao";
import { usePlayer } from "./hooks/usePlayer";
import { useTema } from "./hooks/useTema";
import { carregarHistorico, primeiraVisita } from "./logica/armazenamento";
import { compartilharTexto } from "./logica/compartilhar";
import { calcularEstatisticas } from "./logica/estatisticas";
import { NOME_DO_MODO as NOME, placares, resumoDoDia, terminou } from "./logica/resumo";

export function App() {
  const { modo, card, abrir, fechar, trocarModo: navegarPara } = useNavegacao();
  const [aviso, setAviso] = useState("");
  const estouro = useRef<HTMLDivElement>(null);
  const player = usePlayer();
  const { dias, dia, desafio, artistas, nomes, numero, erroGeral, ocupado, mensagem, novaLinha, escolherDesafio: escolher, limparAvisos, enviar } =
    useDia(modo, {
      onTerminou: (d) => {
        player.parar();
        if (d.status === "venceu") {
          const e = estouro.current;
          e?.classList.remove("ativo");
          void e?.offsetWidth;
          e?.classList.add("ativo");
        }
        setTimeout(() => abrir("revelacao"), d.status === "venceu" ? 700 : 300);
      },
      onTrechoLiberado: (preview, indice) => player.tocarTrecho(preview, indice),
    });

  useEffect(() => {
    if (primeiraVisita()) abrir("como-jogar");
  }, [abrir]);

  // Trocar de Modo (pela aba ou pelo "voltar" do navegador) para o áudio e limpa os avisos.
  useEffect(() => {
    player.parar();
    limparAvisos();
  }, [modo, player.parar, limparAvisos]);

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

  const trocarModo = (m: Modo, substituir = false) => navegarPara(m, substituir);
  const escolherDesafio = (n: number) => {
    player.parar();
    escolher(n);
  };

  if (erroGeral && !dia) return <Moldura onAjuda={() => abrir("como-jogar")} onEstatisticas={() => {}}><p className={l.carregando}>{erroGeral}</p></Moldura>;

  const proximoAberto = dia?.desafios.find((d) => d.numero !== numero[modo] && !terminou(d));
  const outro: Modo = modo === "nacional" ? "internacional" : "nacional";
  const outroAberto = dias[outro]?.desafios.some((d) => !terminou(d));
  const estatisticas = calcularEstatisticas(carregarHistorico(modo), dia?.data ?? diaDoJogo(new Date()));

  const compartilhar = async () => {
    if (!dia) return;
    const texto = await compartilharTexto(resumoDoDia(modo, dia.data, placares(dia.desafios), location.origin));
    if (!texto) return;
    setAviso(texto);
    setTimeout(() => setAviso(""), 1800);
  };

  return (
    <Moldura onAjuda={() => abrir("como-jogar")} onEstatisticas={() => abrir("estatisticas")}>
      <nav className={l.abas} aria-label="Modo">
        {MODOS.map((m) => {
          const Icone = m === "nacional" ? FlagIcon : GlobeHemisphereWestIcon;
          return (
            <button key={m} aria-current={m === modo} disabled={ocupado} onClick={() => trocarModo(m)}>
              <Icone weight="bold" aria-hidden />
              {NOME[m]}
            </button>
          );
        })}
      </nav>
      <div className={l.painel}>
        <div className={l.painelTopo}>
          <nav className={l.seg} aria-label="Desafio">
            {(dia ? dia.desafios.map((d) => d.numero) : [1, 2, 3]).map((n) => (
              <button key={n} aria-current={n === numero[modo]} disabled={ocupado} onClick={() => escolherDesafio(n)}>
                Desafio {n}
              </button>
            ))}
          </nav>
        </div>
        {erroGeral && dia && <p className={l.carregando}>{erroGeral}</p>}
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
              onVerRevelacao={() => abrir("revelacao")}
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

      <Dialogo aberto={card === "revelacao" && !!desafio?.revelacao} titulo={`${NOME[modo]} · Desafio ${numero[modo]}`} onFechar={() => { player.parar(); fechar(); }}>
        {desafio && (
          <Revelacao
            desafio={desafio}
            player={player}
            proximo={proximoAberto ? "desafio" : "resumo"}
            onProximo={() => {
              player.parar();
              if (proximoAberto) {
                fechar();
                escolherDesafio(proximoAberto.numero);
              } else abrir("resumo");
            }}
          />
        )}
      </Dialogo>
      <Dialogo aberto={card === "resumo" && !!dia} titulo={`Resumo do dia · ${NOME[modo]}`} onFechar={fechar}>
        {dia && (
          <ResumoDoDia
            desafios={dia.desafios}
            nomeModo={NOME[modo]}
            estatisticas={estatisticas}
            onCompartilhar={compartilhar}
            outroModo={outroAberto ? { nome: NOME[outro], onJogar: () => trocarModo(outro, true) } : null}
          />
        )}
      </Dialogo>
      <Dialogo aberto={card === "estatisticas"} titulo={`Estatísticas · ${NOME[modo]}`} onFechar={fechar}>
        <Numeros e={estatisticas} minha={desafio?.status === "venceu" ? desafio.tentativas.length : undefined} />
      </Dialogo>
      <Dialogo aberto={card === "como-jogar"} titulo="Como jogar" onFechar={fechar}>
        <ComoJogar modo={modo} onFechar={fechar} />
      </Dialogo>
      <div className="estouro" ref={estouro} aria-hidden />
      {aviso && <div className="aviso" role="status">{aviso}</div>}
    </Moldura>
  );
}

function Moldura({ children, onAjuda, onEstatisticas }: { children: React.ReactNode; onAjuda: () => void; onEstatisticas: () => void }) {
  const { tema, alternar } = useTema();
  return (
    <>
      <div className="luz-de-palco" aria-hidden />
      <div className={l.wrap}>
        <header className={l.topo}>
          <h1 className="marca">
            WHO<span>SING</span>
          </h1>
          <div className={l.icones}>
            <button className={l.icone} aria-label="Como jogar" onClick={onAjuda}>
              <QuestionIcon size={20} aria-hidden />
            </button>
            <button className={l.icone} aria-label="Estatísticas" onClick={onEstatisticas}>
              <ChartBarIcon size={20} aria-hidden />
            </button>
            <button className={l.icone} aria-label={tema === "claro" ? "Usar tema escuro" : "Usar tema claro"} onClick={alternar}>
              {tema === "claro" ? <MoonIcon size={20} aria-hidden /> : <SunIcon size={20} aria-hidden />}
            </button>
            <Menu />
          </div>
        </header>
        {children}
      </div>
    </>
  );
}
