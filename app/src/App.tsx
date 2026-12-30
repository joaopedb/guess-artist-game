import { ChartBarIcon, CheckIcon, MoonIcon, QuestionIcon, SunIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { diaDoJogo } from "../shared/dia";
import { TENTATIVAS } from "../shared/partida";
import { MODOS, type Modo } from "../shared/tipos";
import type { EstadoDesafio } from "../shared/api";
import { Anuncio } from "./componentes/Anuncio";
import { ComoJogar, Numeros, ResumoDoDia, Revelacao } from "./componentes/Cartoes";
import { Dialogo } from "./componentes/Dialogo";
import { Grid } from "./componentes/Grid";
import l from "./componentes/Layout.module.css";
import { Menu } from "./componentes/Menu";
import { Abertura } from "./componentes/Abertura";
import { Palco } from "./componentes/Palco";
import { tempoParaRevelar } from "./componentes/Pista";
import { COLUNAS } from "./logica/colunas";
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
  const { dias, dia, desafio, artistas, nomes, numero, erroGeral, ocupado, mensagem, aviso: avisoDaJogada, novaLinha, escolherDesafio: escolher, limparAvisos, enviar } =
    useDia(modo, {
      onTerminou: (d) => {
        player.parar();
        // Terminou num palpite: espera os cards dele aparecerem antes de comemorar e abrir a revelação.
        const espera = d.tentativas.at(-1)?.tipo === "palpite" ? tempoParaRevelar(COLUNAS.length) : 0;
        setTimeout(() => {
          if (d.status === "venceu") {
            const e = estouro.current;
            e?.classList.remove("ativo");
            void e?.offsetWidth;
            e?.classList.add("ativo");
          }
          setTimeout(() => abrir("revelacao"), d.status === "venceu" ? 700 : 300);
        }, espera);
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

  const trocarModo = (m: Modo, substituir = false) => navegarPara(m, substituir);
  const escolherDesafio = (n: number) => {
    player.parar();
    escolher(n);
  };

  const abas = (
    <nav className={l.abas} aria-label="Modo">
      {MODOS.map((m) => (
        <button key={m} aria-current={m === modo} disabled={ocupado} onClick={() => trocarModo(m)}>
          {NOME[m]}
        </button>
      ))}
    </nav>
  );

  if (erroGeral && !dia) return <Moldura abas={abas} onAjuda={() => abrir("como-jogar")} onEstatisticas={() => {}}><p className={l.carregando}>{erroGeral}</p></Moldura>;
  // Até o primeiro dia chegar, a abertura (a mesma do index.html); depois, trocar de Modo nunca volta para ela.
  if (!dias.nacional && !dias.internacional) return <Abertura />;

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
    <Moldura abas={abas} onAjuda={() => abrir("como-jogar")} onEstatisticas={() => abrir("estatisticas")}>
      <nav className={l.indice} aria-label="Desafios de hoje">
        <div className={l.desafios}>
          {(dia ? dia.desafios : [1, 2, 3].map((numero) => ({ numero }) as Partial<EstadoDesafio> & { numero: number })).map((d) => (
            <button key={d.numero} className={l.desafio} aria-current={d.numero === numero[modo]} disabled={ocupado} onClick={() => escolherDesafio(d.numero)}>
              <SeloDoDesafio d={d} />
              <span>
                Desafio {d.numero}
                {situacao(d) && <span className="oculto">, {situacao(d)}</span>}
              </span>
            </button>
          ))}
        </div>
      </nav>
      {erroGeral && dia && <p className={l.carregando}>{erroGeral}</p>}
      <div className={l.miolo}>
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
              aviso={avisoDaJogada}
              onPalpite={(artista) => enviar({ data: dia.data, modo, desafio: desafio.numero, artista })}
              onDica={() => enviar({ data: dia.data, modo, desafio: desafio.numero, dica: true })}
              onDesistir={() => enviar({ data: dia.data, modo, desafio: desafio.numero, desistir: true })}
              onVerRevelacao={() => abrir("revelacao")}
            />
            <section className={l.cifras} aria-labelledby="titulo-cifras">
              {/* sem título visível: o h2 fica só para leitores de tela */}
              <h2 id="titulo-cifras" className="oculto">As cifras</h2>
              <Grid desafio={desafio} modo={modo} nomes={nomes} novaLinha={novaLinha} />
            </section>
          </main>
        )}
        <Anuncio />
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

/** Estado de cada Desafio no índice, só para leitores de tela (na tela fica o selo): sem revelar nada além do placar. */
function situacao(d: Partial<EstadoDesafio>): string {
  if (!d.status) return "";
  if (d.status === "venceu") return `acertou em ${d.tentativas?.length}`;
  if (d.status === "perdeu") return "não foi dessa vez";
  const feitas = d.tentativas?.length ?? 0;
  return feitas === 0 ? "não começou" : `tentativa ${feitas + 1} de ${TENTATIVAS}`;
}

function SeloDoDesafio({ d }: { d: Partial<EstadoDesafio> & { numero: number } }) {
  if (d.status === "venceu") return <span className={`${l.selo} ${l.venceu}`}><CheckIcon weight="bold" size={14} aria-hidden /></span>;
  if (d.status === "perdeu") return <span className={`${l.selo} ${l.perdeu}`}><XIcon weight="bold" size={14} aria-hidden /></span>;
  return <span className={l.numeroDesafio} aria-hidden>{d.numero}</span>;
}


function Moldura({ children, abas, onAjuda, onEstatisticas }: { children: React.ReactNode; abas: React.ReactNode; onAjuda: () => void; onEstatisticas: () => void }) {
  const { tema, alternar } = useTema();
  return (
    <>
      <header className={`capa ${l.capa}`}>
        <div className={l.capaDentro}>
          <div className={l.logo}>
            <h1 className="marca">
              WHO<span>SING</span>
            </h1>
            <p className={l.chamada}>Ouça o trecho.<br />Adivinhe quem canta.</p>
          </div>
          {abas}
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
        </div>
      </header>
      {children}
    </>
  );
}
