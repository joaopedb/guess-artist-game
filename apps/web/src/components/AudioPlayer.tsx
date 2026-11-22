import { useCallback, useEffect, useRef, useState } from "react";

import { audioUrl } from "../api";

interface Props {
  trackId: number;
  unlockedSeconds: number;
  attemptsLeft: number;
  coverUrl?: string | null;
}

const PREVIEW_SECONDS = 30;

/** Heardle-style player: replays the unlocked excerpt, never beyond the limit. */
export function AudioPlayer({ trackId, unlockedSeconds, attemptsLeft, coverUrl }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.load();
    }
    setPlaying(false);
    setCurrent(0);
    setUnavailable(false);
  }, [trackId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > unlockedSeconds) {
      audio.pause();
      audio.currentTime = 0;
      setCurrent(0);
    }
  }, [unlockedSeconds]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || unavailable) return;
    if (audio.paused) {
      if (audio.currentTime >= unlockedSeconds - 0.1) audio.currentTime = 0;
      void audio.play().catch(() => setUnavailable(true));
    } else {
      audio.pause();
    }
  }, [unavailable, unlockedSeconds]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.code !== "Space" || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "BUTTON", "SELECT"].includes(target.tagName)) {
        return;
      }
      event.preventDefault();
      toggle();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [toggle]);

  function handleTimeUpdate() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.currentTime >= unlockedSeconds) {
      audio.pause();
      audio.currentTime = 0;
      setCurrent(0);
      return;
    }
    setCurrent(audio.currentTime);
  }

  const progress = Math.min(current / PREVIEW_SECONDS, 1) * 100;
  const limit = Math.min(unlockedSeconds / PREVIEW_SECONDS, 1) * 100;

  return (
    <section
      aria-label="Trecho do dia"
      className="flex flex-col items-center rounded-xl bg-surface p-6 text-center"
    >
      {coverUrl ? (
        <img
          src={coverUrl}
          alt="Capa da faixa do dia"
          className="h-32 w-32 rounded-lg object-cover"
        />
      ) : (
        <div className="flex h-32 w-32 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-surface-2 text-5xl">
          ♪
        </div>
      )}

      <audio
        ref={audioRef}
        src={audioUrl(trackId)}
        preload="none"
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrent(0);
        }}
        onError={() => setUnavailable(true)}
      />

      <button
        type="button"
        onClick={toggle}
        disabled={unavailable}
        aria-label={playing ? "Pausar trecho" : "Reproduzir trecho"}
        className="mt-5 flex h-11 w-11 items-center justify-center rounded-full bg-accent text-lg text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {playing ? "❚❚" : "▶"}
      </button>

      <div
        className="relative mt-4 h-1.5 w-64 max-w-full rounded-full bg-surface-2"
        role="progressbar"
        aria-label="Progresso do trecho"
        aria-valuenow={Math.round(current)}
        aria-valuemin={0}
        aria-valuemax={unlockedSeconds}
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${progress}%` }}
        />
        <div
          className="absolute top-0 h-full w-0.5 bg-tertiary"
          style={{ left: `${limit}%` }}
        />
      </div>

      <p className="mt-4 text-sm text-secondary">
        <strong className="text-primary">{unlockedSeconds}s</strong> de 30s liberados
      </p>
      <p className="mt-1 text-xs text-tertiary">
        {attemptsLeft} tentativa{attemptsLeft === 1 ? "" : "s"} restante
        {attemptsLeft === 1 ? "" : "s"} · replays ilimitados
      </p>
      {unavailable && (
        <p role="status" className="mt-3 text-sm text-partial">
          Sem áudio hoje — use as pistas abaixo.
        </p>
      )}
    </section>
  );
}
