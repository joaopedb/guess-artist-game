import { useMemo, useRef, useState } from "react";

import type { ArtistCatalogEntry, ArtistSuggestion } from "../api";
import { rankArtists } from "../search";

interface Props {
  catalog: ArtistCatalogEntry[];
  loading: boolean;
  disabled: boolean;
  onSelect: (artist: ArtistSuggestion) => void;
}

export function SearchCombobox({ catalog, loading, disabled, onSelect }: Props) {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapper = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => rankArtists(catalog, term), [catalog, term]);
  const visible = open && term.trim().length >= 2;

  function choose(artist: ArtistSuggestion) {
    onSelect(artist);
    setTerm(artist.name);
    setOpen(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!visible || suggestions.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const artist = suggestions[active];
      if (artist) choose(artist);
    }
  }

  return (
    <div
      ref={wrapper}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <label htmlFor="artist-search" className="mb-2 block text-sm text-secondary">
        Digite um artista
      </label>
      <input
        id="artist-search"
        type="text"
        autoComplete="off"
        role="combobox"
        aria-expanded={visible}
        aria-controls="artist-options"
        aria-autocomplete="list"
        disabled={disabled}
        value={term}
        placeholder="Ex.: Legião Urbana"
        onChange={(event) => {
          setTerm(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className="w-full rounded-lg border border-surface-2 bg-surface-2 px-4 py-3 text-primary placeholder:text-tertiary focus:border-accent"
      />

      {visible && (
        <ul
          id="artist-options"
          role="listbox"
          className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-surface-2 bg-surface-2 py-1 shadow-lg"
        >
          {loading && suggestions.length === 0 && (
            <li className="px-4 py-3 text-sm text-tertiary">Carregando artistas…</li>
          )}
          {!loading && suggestions.length === 0 && (
            <li className="px-4 py-3 text-sm text-secondary">
              Nenhum artista elegível encontrado.
            </li>
          )}
          {suggestions.map((artist, index) => (
            <li key={artist.id} role="option" aria-selected={index === active}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(artist)}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
                  index === active ? "bg-accent/20 text-primary" : "text-secondary"
                }`}
              >
                <span>{artist.name}</span>
                <span className="text-xs text-tertiary">{artist.country}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
