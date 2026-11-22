import { describe, expect, it } from "vitest";

import type { ArtistCatalogEntry } from "./api";
import { normalizeName, rankArtists } from "./search";

function artist(
  id: number,
  name: string,
  normalizedName = normalizeName(name),
): ArtistCatalogEntry {
  return { id, name, normalized_name: normalizedName, country: "Brasil" };
}

const catalog = [
  artist(1, "Legião Urbana"),
  artist(2, "Legião Urbana Instrumental"),
  artist(3, "Rádio Legião"),
  artist(4, "Zé Legião"),
  artist(5, "Banda da Legião"),
  artist(6, "Os Mutantes"),
  artist(7, "Neolegião"),
];

describe("normalizeName", () => {
  it("lowercases, removes accents and punctuation, and collapses spaces", () => {
    expect(normalizeName("  Guns N'  Roses!  ")).toBe("guns n roses");
    expect(normalizeName("Legião Urbana")).toBe("legiao urbana");
  });
});

describe("rankArtists", () => {
  it("returns nothing for terms shorter than two characters", () => {
    expect(rankArtists(catalog, "l")).toEqual([]);
    expect(rankArtists(catalog, " ")).toEqual([]);
  });

  it("orders exact, prefix, word start and contained matches", () => {
    expect(rankArtists(catalog, "legiao").map((item) => item.id)).toEqual([
      1, 2, 5, 3, 4, 7,
    ]);
  });

  it("finds contained matches without requiring the start of a word", () => {
    expect(rankArtists(catalog, "utant").map((item) => item.id)).toEqual([6]);
  });

  it("normalizes the typed term the same way as the catalog", () => {
    expect(rankArtists(catalog, "LEGIAO").map((item) => item.id)).toEqual([
      1, 2, 5, 3, 4, 7,
    ]);
  });

  it("respects the result limit", () => {
    expect(rankArtists(catalog, "legiao", 2).map((item) => item.id)).toEqual([1, 2]);
  });
});
