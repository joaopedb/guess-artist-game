import { useEffect, useRef } from "react";

import type { Reveal } from "../api";

interface Props {
  reveal: Reveal;
  attempt: number;
  maxAttempts: number;
  solved: boolean;
  onClose: () => void;
}

export function RevealModal({ reveal, attempt, maxAttempts, solved, onClose }: Props) {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButton.current?.focus();
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reveal-title"
        className="reveal-modal w-full max-w-sm rounded-2xl bg-surface p-6 text-center shadow-2xl"
      >
        <p className="text-sm text-secondary">
          {solved ? `Você descobriu em ${attempt}/${maxAttempts}!` : "O artista era…"}
        </p>
        <h2 id="reveal-title" className="mt-3 text-2xl font-bold">
          {reveal.artist}
        </h2>
        <p className="mt-1 text-sm text-secondary">{reveal.track}</p>

        {reveal.preview_url && (
          <audio
            controls
            src={reveal.preview_url}
            preload="none"
            aria-label="Faixa completa (30 segundos)"
            className="mt-5 w-full"
          />
        )}

        {reveal.cover_url ? (
          <img
            src={reveal.cover_url}
            alt={`Capa de ${reveal.track}`}
            className="mx-auto mt-5 h-40 w-40 rounded-lg object-cover"
          />
        ) : (
          <div className="mx-auto mt-5 flex h-40 w-40 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-surface-2 text-4xl">
            ♪
          </div>
        )}

        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-accent px-4 py-3 font-semibold text-white hover:bg-accent-hover"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}
