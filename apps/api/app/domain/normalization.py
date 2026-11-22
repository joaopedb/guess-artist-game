"""Name normalization shared by the catalog import and the future autocomplete."""

import re
import unicodedata


def normalize_name(value: str) -> str:
    """Lowercase, strip accents and punctuation, collapse spaces.

    Example: "Guns N' Roses" -> "guns n roses".
    """
    decomposed = unicodedata.normalize("NFKD", value)
    ascii_text = "".join(char for char in decomposed if not unicodedata.combining(char))
    cleaned = re.sub(r"[^a-zA-Z0-9]+", " ", ascii_text.lower())
    return re.sub(r"\s+", " ", cleaned).strip()


def display_name(name: str, country: str, duplicated: bool) -> str:
    """Disambiguate artists with the same name using their country (game.md section 9)."""
    return f"{name} ({country})" if duplicated else name
