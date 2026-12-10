import { useCallback, useState } from "react";

export type Tema = "claro" | "escuro";
const CHAVE = "whosing:tema";

/** Tema efetivo: a escolha gravada (aplicada no <head>, antes de pintar) ou o do sistema. */
function temaAtual(): Tema {
  const marcado = document.documentElement.dataset.tema;
  if (marcado === "claro" || marcado === "escuro") return marcado;
  return matchMedia("(prefers-color-scheme: light)").matches ? "claro" : "escuro";
}

export function useTema() {
  const [tema, setTema] = useState<Tema>(temaAtual);
  const alternar = useCallback(() => {
    const novo: Tema = temaAtual() === "claro" ? "escuro" : "claro";
    document.documentElement.dataset.tema = novo;
    try {
      localStorage.setItem(CHAVE, novo);
    } catch {
      // sem armazenamento: vale só nesta visita
    }
    setTema(novo);
  }, []);
  return { tema, alternar };
}
