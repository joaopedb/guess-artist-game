import { XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, type ReactNode } from "react";
import s from "./Cartoes.module.css";

/** Card sobreposto: <dialog> nativo (fecha com Esc ou no X). */
export function Dialogo({ aberto, titulo, onFechar, children }: { aberto: boolean; titulo: string; onFechar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const abertoAgora = useRef(aberto);
  abertoAgora.current = aberto;
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);
  return (
    <dialog ref={ref} aria-label={titulo} onClose={() => {
      // Só o Esc do usuário conta como fechar. O close() feito aqui quando outro card assume
      // também dispara "close", e chamar onFechar nesse caso apagaria o card novo.
      if (abertoAgora.current) onFechar();
    }}>
      {aberto && (
        <>
          <div className={s.topo}>
            <h2>{titulo}</h2>
            <button className={s.fechar} aria-label="Fechar" onClick={onFechar}>
              <XIcon weight="bold" size={18} />
            </button>
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}
