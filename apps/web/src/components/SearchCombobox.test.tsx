import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ArtistCatalogEntry, ArtistSuggestion } from "../api";
import { SearchCombobox } from "./SearchCombobox";

const catalog: ArtistCatalogEntry[] = [
  { id: 1, name: "Legião Urbana", normalized_name: "legiao urbana", country: "Brasil" },
  { id: 2, name: "Os Mutantes", normalized_name: "os mutantes", country: "Brasil" },
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("SearchCombobox", () => {
  it("filters the preloaded catalog without requesting the API", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const onSelect = vi.fn<(artist: ArtistSuggestion) => void>();
    const user = userEvent.setup();

    render(
      <SearchCombobox
        catalog={catalog}
        loading={false}
        disabled={false}
        onSelect={onSelect}
      />,
    );

    await user.type(screen.getByRole("combobox"), "legiao");

    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option", { name: /Legião Urbana/ })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /Legião Urbana/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
  });

  it("shows the loading state while the catalog is arriving", async () => {
    const user = userEvent.setup();
    render(
      <SearchCombobox catalog={[]} loading disabled={false} onSelect={vi.fn()} />,
    );

    await user.type(screen.getByRole("combobox"), "le");

    expect(screen.getByText("Carregando artistas…")).toBeInTheDocument();
  });
});
