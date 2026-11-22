import type { GuessResult } from "../api";
import { describeGuess } from "../grid";

interface Props {
  guesses: GuessResult[];
  maxAttempts: number;
}

const HEADERS = ["#", "Nome", "Gênero", "Estreia", "Faixa", "País", "Formação"];

export function GuessGrid({ guesses, maxAttempts }: Props) {
  return (
    <section aria-label="Palpites" className="mt-8">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-secondary">
          Seus palpites
        </h2>
        <span className="text-xs text-tertiary">
          {guesses.length}/{maxAttempts}
        </span>
      </div>

      {guesses.length === 0 ? (
        <p className="rounded-lg bg-surface p-6 text-center text-sm text-secondary">
          Seus palpites aparecerão aqui.
        </p>
      ) : (
        <div className="guess-grid" aria-live="polite">
          <div className="guess-header" aria-hidden="true">
            {HEADERS.map((header) => (
              <span key={header}>{header}</span>
            ))}
          </div>
          {guesses.map((guess, index) => (
            <div
              key={guess.attempt}
              className={index === guesses.length - 1 ? "guess-row guess-row-new" : "guess-row"}
            >
              <div className="cell-attempt flex items-center text-xs text-secondary">
                {guess.attempt}
              </div>
              {describeGuess(guess.fields).map((cell) => (
                <div
                  key={cell.key}
                  data-label={cell.label}
                  data-status={cell.status}
                  className="guess-cell"
                  aria-label={`${cell.label}: ${cell.value}. ${cell.detail}`}
                >
                  <span className="cell-icon" aria-hidden="true">
                    {cell.icon}
                  </span>
                  <span className="cell-value" title={cell.value}>
                    {cell.value}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
