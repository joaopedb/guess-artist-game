/** Public API contracts. The secret artist is never part of these types. */

export type FieldStatus = "exact" | "near" | "wrong";
export type Arrow = "up" | "down" | null;

export interface TextField {
  status: FieldStatus;
  label: string;
  continent?: string;
}

export interface GenreField {
  status: FieldStatus;
  labels: string[];
  matched: string[];
}

export interface YearField {
  status: FieldStatus;
  value: number;
  arrow: Arrow;
}

export interface GuessFields {
  name: TextField;
  genre: GenreField;
  debut_year: YearField;
  track_year: YearField;
  country: TextField;
  formation: TextField;
}

export interface GuessResult {
  attempt: number;
  guessed: { id: number; name: string };
  fields: GuessFields;
  unlocked_seconds: number;
  solved: boolean;
  finished: boolean;
}

export interface Reveal {
  artist: string;
  track: string;
  cover_url: string | null;
  preview_url: string | null;
}

export interface GuessResponse extends GuessResult {
  reveal: Reveal | null;
}

export interface TodayResponse {
  genre: string;
  challenge_date: string;
  max_attempts: number;
  unlocked_seconds: number;
  status: "playing" | "won" | "lost";
  track_id: number;
  guesses: GuessResult[];
  reveal: Reveal | null;
}

export interface ArtistSuggestion {
  id: number;
  name: string;
  country: string;
}

export interface ArtistCatalogEntry extends ArtistSuggestion {
  normalized_name: string;
}

export interface BootstrapResponse {
  challenge_date: string;
  catalog: ArtistCatalogEntry[];
  categories: Record<string, TodayResponse>;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const API_URL = import.meta.env.VITE_API_URL ?? "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(0, "Não foi possível falar com o servidor.");
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { detail?: string }
      | null;
    throw new ApiError(response.status, body?.detail ?? "Erro inesperado.");
  }
  return (await response.json()) as T;
}

export function getToday(genre: string): Promise<TodayResponse> {
  return request(`/api/game/today?genre=${encodeURIComponent(genre)}`);
}

export function postGuess(genre: string, artistId: number): Promise<GuessResponse> {
  return request("/api/game/guess", {
    method: "POST",
    body: JSON.stringify({ genre, artist_id: artistId }),
  });
}

export function searchArtists(
  term: string,
  signal?: AbortSignal,
): Promise<ArtistSuggestion[]> {
  return request(`/api/search/artists?q=${encodeURIComponent(term)}`, { signal });
}

export function getCatalog(): Promise<ArtistCatalogEntry[]> {
  return request("/api/search/catalog");
}

export function getBootstrap(): Promise<BootstrapResponse> {
  return request("/api/game/bootstrap");
}

/** The API redirects this to Apple's official 30s preview. */
export function audioUrl(trackId: number): string {
  return `${API_URL}/api/audio/${trackId}`;
}
