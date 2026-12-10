import { ChatCircleTextIcon, InfoIcon, ListIcon, QuestionIcon, ShieldCheckIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import site from "../../site.json";
import l from "./Layout.module.css";

/** Menu ☰ do topo: páginas do site e feedback (os itens que dependem de e-mail ou formulário só aparecem quando existem). */
export function Menu() {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => ref.current?.contains(e.target as Node) || setAberto(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    addEventListener("pointerdown", fora);
    addEventListener("keydown", esc);
    return () => {
      removeEventListener("pointerdown", fora);
      removeEventListener("keydown", esc);
    };
  }, [aberto]);
  const feedback: string | null = site.feedback;
  const email: string | null = site.email;
  return (
    <div className={l.menu} ref={ref}>
      <button className={l.icone} aria-label="Menu" aria-expanded={aberto} aria-haspopup="menu" onClick={() => setAberto((a) => !a)}>
        <ListIcon size={20} aria-hidden />
      </button>
      {aberto && (
        <nav className={l.menuLista} aria-label="Menu">
          <a href="/perguntas-frequentes"><QuestionIcon size={18} aria-hidden /> Perguntas frequentes</a>
          {feedback && (
            <a href={feedback} target="_blank" rel="noopener"><ChatCircleTextIcon size={18} aria-hidden /> Enviar feedback</a>
          )}
          <a href="/sobre"><InfoIcon size={18} aria-hidden /> Sobre o WhoSing</a>
          {email && <a href="/privacidade"><ShieldCheckIcon size={18} aria-hidden /> Privacidade</a>}
        </nav>
      )}
    </div>
  );
}
