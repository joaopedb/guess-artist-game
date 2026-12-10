import { useCallback, useEffect, useRef, useState } from "react";
import type { Modo } from "../../shared/tipos";
import { guardarModo, ultimoModo } from "../logica/armazenamento";
import { JANELAS, caminhoDe, lerRota, type Janela } from "../logica/rota";

export type Card = "revelacao" | "resumo" | Janela | null;
type Estado = { card?: Card; nosso?: boolean } | null;

const ehJanela = (c: Card): c is Janela => JANELAS.includes(c as Janela);

/**
 * Modo e card aberto, ligados ao endereço e ao histórico do navegador:
 * - /nacional e /internacional; "/" abre o último Modo jogado;
 * - Estatísticas e Como jogar ganham endereço (/nacional/estatisticas); revelação e resumo só uma entrada no histórico;
 * - "voltar" fecha o card aberto em vez de sair do site.
 */
export function useNavegacao() {
  const [inicial] = useState(() => {
    const rota = lerRota(location.pathname);
    const modo = rota?.modo ?? ultimoModo() ?? "nacional";
    const card: Card = rota?.janela ?? null;
    history.replaceState(null, "", caminhoDe(modo, card) + location.search);
    return { modo, card };
  });
  const [modo, setModo] = useState<Modo>(inicial.modo);
  const [card, setCard] = useState<Card>(inicial.card);
  const atual = useRef({ modo, card });
  atual.current = { modo, card };

  useEffect(() => {
    guardarModo(modo);
  }, [modo]);

  useEffect(() => {
    const voltou = () => {
      const rota = lerRota(location.pathname);
      setModo(rota?.modo ?? atual.current.modo);
      setCard(rota?.janela ?? (history.state as Estado)?.card ?? null);
    };
    addEventListener("popstate", voltou);
    return () => removeEventListener("popstate", voltou);
  }, []);

  /** Abre um card; se já há um aberto, ele é trocado na mesma entrada do histórico. */
  const abrir = useCallback((c: Exclude<Card, null>) => {
    const url = caminhoDe(atual.current.modo, ehJanela(c) ? c : null);
    const anterior = history.state as Estado;
    if (atual.current.card) history.replaceState({ card: c, nosso: anterior?.nosso ?? false }, "", url);
    else history.pushState({ card: c, nosso: true }, "", url);
    setCard(c);
  }, []);

  const fechar = useCallback(() => {
    if ((history.state as Estado)?.nosso) {
      history.back(); // o popstate fecha o card
    } else {
      history.replaceState(null, "", caminhoDe(atual.current.modo));
      setCard(null);
    }
  }, []);

  /** Troca o Modo. `substituir`: sai de um card direto para o outro Modo, sem deixar o card no histórico. */
  const trocarModo = useCallback((m: Modo, substituir = false) => {
    if (substituir || (history.state as Estado)?.card) history.replaceState(null, "", caminhoDe(m));
    else if (m !== atual.current.modo) history.pushState(null, "", caminhoDe(m));
    setModo(m);
    setCard(null);
  }, []);

  return { modo, card, abrir, fechar, trocarModo };
}
