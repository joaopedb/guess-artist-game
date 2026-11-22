import type { ArtistCatalogEntry } from "./api";

/** Same rules as app/domain/normalization.py in the API. */
export function normalizeName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function score(normalizedName: string, term: string): number {
  if (normalizedName === term) return 100;
  if (normalizedName.startsWith(term)) return 80;
  if (normalizedName.split(" ").some((word) => word.startsWith(term))) return 60;
  if (normalizedName.includes(term)) return 40;
  return 0;
}

/** Ranks the preloaded catalog locally — no request per keystroke. */
export function rankArtists(
  catalog: ArtistCatalogEntry[],
  rawTerm: string,
  limit = 8,
): ArtistCatalogEntry[] {
  const term = normalizeName(rawTerm);
  if (term.length < 2) return [];

  return catalog
    .map((artist) => ({ artist, points: score(artist.normalized_name, term) }))
    .filter((item) => item.points > 0)
    .sort(
      (a, b) =>
        b.points - a.points || a.artist.name.localeCompare(b.artist.name, "pt-BR"),
    )
    .slice(0, limit)
    .map((item) => item.artist);
}
