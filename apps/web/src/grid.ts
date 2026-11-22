import type { FieldStatus, GuessFields } from "./api";

export interface CellView {
  key: string;
  label: string;
  status: FieldStatus;
  icon: string;
  value: string;
  detail: string;
}

const STATUS_TEXT: Record<FieldStatus, string> = {
  exact: "Certo",
  near: "Próximo",
  wrong: "Errado",
};

const STATUS_ICON: Record<FieldStatus, string> = {
  exact: "✓",
  near: "≈",
  wrong: "✕",
};

const ARROW_TEXT = {
  up: "o artista secreto é mais recente",
  down: "o artista secreto é mais antigo",
} as const;

function arrowSuffix(arrow: "up" | "down" | null): string {
  return arrow ? ` ${arrow === "up" ? "↑" : "↓"}` : "";
}

function arrowDetail(arrow: "up" | "down" | null): string {
  return arrow ? ` ${ARROW_TEXT[arrow]}.` : "";
}

function cell(
  key: string,
  label: string,
  status: FieldStatus,
  value: string,
  arrow: "up" | "down" | null = null,
): CellView {
  return {
    key,
    label,
    status,
    icon: `${STATUS_ICON[status]}${arrowSuffix(arrow)}`,
    value,
    detail: `${STATUS_TEXT[status]}.${arrowDetail(arrow)}`,
  };
}

/** Turns the server's result_json into the six visible grid cells. */
export function describeGuess(fields: GuessFields): CellView[] {
  return [
    cell("name", "Nome", fields.name.status, fields.name.label),
    cell(
      "genre",
      "Gênero",
      fields.genre.status,
      fields.genre.labels.join(", ") || "—",
    ),
    cell(
      "debut_year",
      "Estreia",
      fields.debut_year.status,
      String(fields.debut_year.value),
      fields.debut_year.arrow,
    ),
    cell(
      "track_year",
      "Faixa",
      fields.track_year.status,
      String(fields.track_year.value),
      fields.track_year.arrow,
    ),
    cell("country", "País", fields.country.status, fields.country.label),
    cell("formation", "Formação", fields.formation.status, fields.formation.label),
  ];
}
