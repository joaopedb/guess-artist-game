import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  ApiError,
  postGuess,
  type ArtistSuggestion,
  type GuessResponse,
} from "./api";
import { bootstrapQueryOptions } from "./bootstrapQuery";
import { categoryFromParam } from "./categories";
import { AudioPlayer } from "./components/AudioPlayer";
import { CategoryTabs } from "./components/CategoryTabs";
import { GuessGrid } from "./components/GuessGrid";
import { RevealModal } from "./components/RevealModal";
import { SearchCombobox } from "./components/SearchCombobox";

function gameDateInBrazil(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}

export default function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  const genre = categoryFromParam(searchParams.get("genre"));
  const queryClient = useQueryClient();
  const bootstrap = useQuery(bootstrapQueryOptions);

  const [selected, setSelected] = useState<ArtistSuggestion | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastGuess, setLastGuess] = useState<GuessResponse | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [previousDate, setPreviousDate] = useState<string | null>(null);

  useEffect(() => {
    const current = bootstrap.data?.challenge_date;
    if (!current) return;
    if (previousDate !== null && previousDate !== current) {
      setSelected(null);
      setErrorMessage(null);
      setLastGuess(null);
      setDismissed(null);
    }
    setPreviousDate(current);
  }, [bootstrap.data?.challenge_date, previousDate]);

  useEffect(() => {
    function refreshIfNewDay() {
      if (document.hidden) return;
      if (bootstrap.data && bootstrap.data.challenge_date !== gameDateInBrazil()) {
        void bootstrap.refetch();
      }
    }
    window.addEventListener("focus", refreshIfNewDay);
    document.addEventListener("visibilitychange", refreshIfNewDay);
    return () => {
      window.removeEventListener("focus", refreshIfNewDay);
      document.removeEventListener("visibilitychange", refreshIfNewDay);
    };
  }, [bootstrap.data?.challenge_date, bootstrap.refetch]);

  const guess = useMutation({
    mutationFn: (artistId: number) => postGuess(genre, artistId),
    onSuccess: (result) => {
      setLastGuess(result);
      setSelected(null);
      setErrorMessage(null);
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    },
    onError: (error) => {
      setErrorMessage(
        error instanceof ApiError ? error.message : "Não foi possível registrar o palpite.",
      );
    },
  });

  function changeCategory(slug: string) {
    setSelected(null);
    setErrorMessage(null);
    setLastGuess(null);
    setSearchParams(slug === "geral" ? {} : { genre: slug });
  }

  const data = bootstrap.data?.categories[genre];
  const failed =
    bootstrap.isError || (bootstrap.data !== undefined && data === undefined);
  const finished = data?.status !== "playing" && data !== undefined;
  const reveal = data?.reveal ?? (finished ? lastGuess?.reveal : undefined) ?? null;
  const lastAttempt = data?.guesses.at(-1);
  const modalKey = `${genre}:${data?.guesses.length}:${data?.status}`;
  const showModal = Boolean(finished && reveal && lastAttempt && dismissed !== modalKey);
  const attemptsLeft = data ? data.max_attempts - data.guesses.length : 0;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[720px] px-4 py-8">
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">🎵 Adivinhe o Artista</h1>
          <details className="text-sm text-secondary">
            <summary className="cursor-pointer">Como jogar</summary>
            <p className="mt-2 max-w-sm rounded-lg bg-surface p-3 text-xs leading-relaxed">
              Descubra o artista secreto em até 6 palpites. Cada erro libera mais segundos
              do trecho. As cores mostram o que cada campo tem em comum com o secreto.
            </p>
          </details>
        </div>
        <p className="mt-1 text-sm capitalize text-secondary">
          {data ? formatDate(data.challenge_date) : "Preparando o som do dia…"}
        </p>
      </header>

      <CategoryTabs value={genre} onChange={changeCategory} />

      {bootstrap.isPending && (
        <p className="mt-8 rounded-lg bg-surface p-6 text-center text-sm text-secondary">
          Preparando o som do dia…
        </p>
      )}
      {failed && (
        <div className="mt-8 rounded-lg bg-surface p-6 text-center">
          <p className="text-sm text-secondary">Não foi possível carregar o desafio.</p>
          <button
            type="button"
            onClick={() => void bootstrap.refetch()}
            className="mt-3 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {data && (
        <>
          <div className="mt-8">
            <AudioPlayer
              trackId={data.track_id}
              unlockedSeconds={data.unlocked_seconds}
              attemptsLeft={attemptsLeft}
              coverUrl={reveal?.cover_url}
            />
          </div>

          {finished ? (
            <p className="mt-6 rounded-lg bg-surface-2 p-4 text-center text-sm text-secondary">
              Partida encerrada. Escolha outra categoria para jogar de novo.
            </p>
          ) : (
            <div className="mt-6">
              <SearchCombobox
                catalog={bootstrap.data?.catalog ?? []}
                loading={bootstrap.isPending}
                disabled={guess.isPending}
                onSelect={(artist) => {
                  setSelected(artist);
                  setErrorMessage(null);
                }}
              />
              <button
                type="button"
                disabled={selected === null || guess.isPending}
                onClick={() => {
                  if (selected) guess.mutate(selected.id);
                }}
                className="mt-4 w-full rounded-full bg-accent px-4 py-3 font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                {guess.isPending ? "Chutando…" : "Chutar"}
              </button>
              {selected && !guess.isPending && (
                <p className="mt-2 text-center text-xs text-secondary">
                  Palpite: {selected.name}
                </p>
              )}
              {errorMessage && (
                <p role="alert" className="mt-2 text-center text-sm text-partial">
                  {errorMessage}
                </p>
              )}
            </div>
          )}

          <GuessGrid guesses={data.guesses} maxAttempts={data.max_attempts} />
        </>
      )}

      {showModal && reveal && lastAttempt && (
        <RevealModal
          reveal={reveal}
          attempt={lastAttempt.attempt}
          maxAttempts={data?.max_attempts ?? 6}
          solved={lastAttempt.solved}
          onClose={() => setDismissed(modalKey)}
        />
      )}
    </div>
  );
}
