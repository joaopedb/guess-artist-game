import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ArtistaDaLista, EstadoDesafio, EstadoDia } from "../../shared/api";
import { MODOS, type Modo } from "../../shared/tipos";
import { TENTATIVAS } from "../../shared/partida";
import { rotuloDaColuna } from "../logica/colunas";
import { buscarArtistas, buscarDia, jogar, mensagemDeErro, type Jogada } from "../logica/api";
import { registrarDia } from "../logica/armazenamento";
import { terminou } from "../logica/resumo";

export interface Reacoes {
  /** O Desafio acabou de terminar (vitória ou derrota). */
  onTerminou: (desafio: EstadoDesafio) => void;
  /** Erro ou Dica liberou um novo Trecho (índice da faixa). */
  onTrechoLiberado: (preview: string, indice: number) => void;
}

/** Estado do dia nos dois Modos: carrega Desafios e listas de artistas, guarda o Desafio escolhido e envia as jogadas. */
export function useDia(modo: Modo, reacoes: Reacoes) {
  const [dias, setDias] = useState<Partial<Record<Modo, EstadoDia>>>({});
  const [artistas, setArtistas] = useState<Partial<Record<Modo, ArtistaDaLista[]>>>({});
  const [numero, setNumero] = useState<Record<Modo, number>>({ nacional: 1, internacional: 1 });
  const [erroGeral, setErroGeral] = useState("");
  const [ocupado, setOcupado] = useState(false);
  // mensagem: o que a jogada fez (só para leitor de tela); aviso: erro da jogada (visível).
  const [mensagem, setMensagem] = useState("");
  const [aviso, setAviso] = useState("");
  const [novaLinha, setNovaLinha] = useState(false);
  // As reações mudam a cada render do App; o ref evita refazer `enviar` por causa delas.
  const ultimas = useRef(reacoes);
  ultimas.current = reacoes;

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
        .catch(() => setErroGeral("Não deu para carregar a lista de artistas. Recarregue a página."));
    }
  }, []);

  const dia = dias[modo];
  const desafio = dia?.desafios.find((d) => d.numero === numero[modo]);
  const nomes = useMemo(() => new Map((artistas[modo] ?? []).map((a) => [a.id, a.nome])), [artistas, modo]);

  const limparAvisos = useCallback(() => {
    setMensagem("");
    setAviso("");
    setNovaLinha(false);
  }, []);

  const escolherDesafio = useCallback(
    (n: number) => {
      setNumero((x) => ({ ...x, [modo]: n }));
      limparAvisos();
    },
    [modo, limparAvisos],
  );

  const enviar = useCallback(
    async (jogada: Jogada) => {
      if (!dia) return;
      setOcupado(true);
      setMensagem("");
      setAviso("");
      try {
        const atualizado = await jogar(jogada);
        const novoDia = { ...dia, desafios: dia.desafios.map((d) => (d.numero === atualizado.numero ? atualizado : d)) };
        setDias((d) => ({ ...d, [dia.modo]: novoDia }));
        setNovaLinha(true);
        if (terminou(atualizado)) {
          registrarDia(novoDia);
          ultimas.current.onTerminou(atualizado);
        } else {
          const n = atualizado.faixas.length;
          const ultima = atualizado.tentativas.at(-1);
          const feito =
            ultima?.tipo === "palpite" ? "Errou!"
            : ultima?.tipo === "dica" ? (ultima.coluna === "inicial" ? `Dica: começa com ${ultima.valor}.` : `Dica: ${rotuloDaColuna(ultima.coluna, dia.modo)} ${ultima.valor}.`)
            : "Pulou.";
          const ultimaTentativa = atualizado.tentativas.length === TENTATIVAS - 1 ? " Última tentativa: dê um palpite ou desista." : "";
          setMensagem(`${feito} Trecho ${n} liberado.${ultimaTentativa}`);
          const proxima = atualizado.faixas[n - 1];
          if (proxima) ultimas.current.onTrechoLiberado(proxima.preview, n - 1);
        }
      } catch (e) {
        setAviso(mensagemDeErro(e));
      } finally {
        setOcupado(false);
      }
    },
    [dia],
  );

  return { dias, dia, desafio, artistas, nomes, numero, erroGeral, ocupado, mensagem, aviso, novaLinha, escolherDesafio, limparAvisos, enviar };
}

function primeiroAberto(dia: EstadoDia): number {
  return dia.desafios.find((d) => !terminou(d))?.numero ?? 1;
}
