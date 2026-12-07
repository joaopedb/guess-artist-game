import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TRECHO_DURACAO_S, TRECHO_INICIO_S } from "../../shared/partida";

export type Tocando = { tipo: "trecho" | "inteira"; indice: number } | null;

/** Um único <audio> para o jogo todo: toca Trechos curtos (TRECHO_DURACAO_S) nos pads e as faixas inteiras na revelação. */
export function usePlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const vez = useRef(0);
  const [tocando, setTocando] = useState<Tocando>(null);
  const [carregando, setCarregando] = useState<number | null>(null);
  const [falhas, setFalhas] = useState<Set<string>>(new Set());

  useEffect(() => {
    document.body.classList.toggle("tocando", tocando !== null);
  }, [tocando]);

  const parar = useCallback(() => {
    vez.current++;
    audio.current?.pause();
    setTocando(null);
    setCarregando(null);
  }, []);

  const tocar = useCallback(
    (url: string, indice: number, tipo: "trecho" | "inteira") => {
      parar();
      const minha = ++vez.current;
      const a = (audio.current ??= new Audio());
      a.preload = "auto";
      a.src = url;
      setCarregando(indice);
      const soltar = () => {
        setCarregando(null);
        setTocando(null);
      };
      const falhar = () => {
        if (minha !== vez.current) return;
        setFalhas((f) => new Set(f).add(url));
        soltar();
      };
      a.onerror = falhar;
      a.onended = () => minha === vez.current && setTocando(null);
      a.ontimeupdate = () => {
        if (minha === vez.current && tipo === "trecho" && a.currentTime >= TRECHO_INICIO_S + TRECHO_DURACAO_S) {
          a.pause();
          setTocando(null);
        }
      };
      a.onloadedmetadata = () => {
        if (minha !== vez.current) return;
        a.currentTime = tipo === "trecho" ? TRECHO_INICIO_S : 0;
        a.play()
          .then(() => {
            if (minha !== vez.current) return;
            setFalhas((f) => (f.has(url) ? new Set([...f].filter((u) => u !== url)) : f));
            setCarregando(null);
            setTocando({ tipo, indice });
            // Corte preciso: o timeupdate só dispara a cada ~250ms; o timer fecha o Trecho na hora.
            if (tipo === "trecho") {
              const restante = (TRECHO_INICIO_S + TRECHO_DURACAO_S - a.currentTime) * 1000;
              setTimeout(() => {
                if (minha !== vez.current) return;
                a.pause();
                setTocando(null);
              }, Math.max(0, restante));
            }
          })
          .catch((e: unknown) => {
            // Navegador bloqueou o play() fora de um toque (comum no iOS): o áudio está bom, basta tocar o pad.
            if (e instanceof DOMException && e.name === "NotAllowedError") {
              if (minha === vez.current) soltar();
            } else falhar();
          });
      };
    },
    [parar],
  );

  useEffect(() => () => audio.current?.pause(), []);

  const tocarTrecho = useCallback((url: string, i: number) => tocar(url, i, "trecho"), [tocar]);
  const tocarInteira = useCallback((url: string, i: number) => tocar(url, i, "inteira"), [tocar]);
  // Objeto estável entre renders: quem depende do player (useCallback, useEffect) não refaz à toa.
  return useMemo(() => ({ tocando, carregando, falhas, parar, tocarTrecho, tocarInteira }), [tocando, carregando, falhas, parar, tocarTrecho, tocarInteira]);
}

export type Player = ReturnType<typeof usePlayer>;
