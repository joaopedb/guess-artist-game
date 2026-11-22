"""Resolve real iTunes track IDs for the curated artist list.

Reads data/curated/artists.csv and writes data/curated/tracks.csv.
No credentials are needed; only the public iTunes Search API is used.
"""

import argparse
import csv
import difflib
import random
import re
import sys
import time
from pathlib import Path
from typing import Any

import httpx

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "apps" / "api"))

from app.domain.normalization import normalize_name

ITUNES_URL = "https://itunes.apple.com/search"
LIVE_MARKERS = ("ao vivo", "live", "remaster", "remix", "cover", "karaoke")
FIELDS = (
    "artist_key",
    "artist_name",
    "role",
    "requested_track",
    "itunes_track_id",
    "release_year",
    "cover_url",
    "matched_artist",
    "matched_track",
)


def score(result: dict[str, Any], artist: str, track: str) -> float:
    result_artist = normalize_name(str(result.get("artistName", "")))
    result_track = normalize_name(str(result.get("trackName", "")))
    wanted_artist = normalize_name(artist)
    wanted_track = normalize_name(track)

    # Never accept a track by an unrelated artist (covers and tribute bands
    # are common in iTunes results). Featured guests are allowed.
    artist_matches = (
        result_artist == wanted_artist
        or wanted_artist in result_artist
        or result_artist in wanted_artist
    )
    if not artist_matches:
        return -100.0

    similarity = difflib.SequenceMatcher(None, result_track, wanted_track).ratio()
    track_matches = (
        result_track == wanted_track
        or wanted_track in result_track
        or result_track in wanted_track
        or similarity >= 0.7
    )
    if not track_matches:
        return -100.0

    points = 4.0 if result_artist == wanted_artist else 2.0
    if result_track == wanted_track:
        points += 4
    elif wanted_track in result_track or result_track in wanted_track:
        points += 3

    points += similarity
    if any(marker in result_track for marker in LIVE_MARKERS):
        points -= 2
    return points


def search(client: httpx.Client, term: str, country: str) -> list[dict[str, Any]]:
    """Search iTunes, retrying the intermittent 403/429 throttling with jitter."""
    for attempt in range(5):
        try:
            response = client.get(
                ITUNES_URL,
                params={
                    "term": term,
                    "entity": "song",
                    "limit": 10,
                    "country": country,
                },
            )
            response.raise_for_status()
            results: list[dict[str, Any]] = response.json().get("results", [])
            return results
        except httpx.HTTPStatusError as error:
            status = error.response.status_code
            if attempt == 4 or status not in {403, 429, 500, 502, 503, 504}:
                print(f"  falha ao buscar {term!r}: HTTP {status}", file=sys.stderr)
                return []
            time.sleep(1.5 * (attempt + 1) + random.uniform(0, 1))
        except (httpx.HTTPError, ValueError) as error:
            if attempt == 4:
                print(
                    f"  falha ao buscar {term!r}: {type(error).__name__}",
                    file=sys.stderr,
                )
                return []
            time.sleep(0.5 * (attempt + 1))
    return []


def cover_url(result: dict[str, Any]) -> str:
    url = str(result.get("artworkUrl100") or "")
    return re.sub(r"/\d+x\d+bb\.jpg$", "/600x600bb.jpg", url)


def release_year(result: dict[str, Any]) -> str:
    return str(result.get("releaseDate", ""))[:4]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--input", type=Path, default=REPO_ROOT / "data/curated/artists.csv"
    )
    parser.add_argument(
        "--output", type=Path, default=REPO_ROOT / "data/curated/tracks.csv"
    )
    parser.add_argument("--country", default="br")
    parser.add_argument(
        "--delay", type=float, default=0.2, help="seconds between requests"
    )
    parser.add_argument(
        "--only-missing",
        action="store_true",
        help="keep IDs already resolved in the output file and fetch only the missing ones",
    )
    args = parser.parse_args()

    artists = list(csv.DictReader(args.input.open(encoding="utf-8")))
    previous: dict[tuple[str, str], dict[str, str]] = {}
    if args.only_missing and args.output.exists():
        for saved in csv.DictReader(args.output.open(encoding="utf-8")):
            previous[(saved.get("artist_key", ""), saved["role"])] = saved

    output_rows: list[dict[str, str]] = []
    found = 0

    with httpx.Client(
        timeout=10.0, headers={"User-Agent": "guess-artist-catalog/1.0"}
    ) as client:
        for artist in artists:
            for role, column in (
                ("primary", "primary_track"),
                ("fallback", "fallback_track"),
            ):
                track = artist[column].strip()
                row: dict[str, str] = {
                    "artist_key": artist["artist_key"],
                    "artist_name": artist["name"],
                    "role": role,
                    "requested_track": track,
                    "itunes_track_id": "",
                    "release_year": "",
                    "cover_url": "",
                    "matched_artist": "",
                    "matched_track": "",
                }
                previous_row = previous.get((artist["artist_key"], role))
                if (
                    previous_row
                    and previous_row.get("itunes_track_id")
                    and previous_row.get("requested_track") == track
                ):
                    row = previous_row
                    row["artist_key"] = artist["artist_key"]
                    found += 1
                elif track:
                    results: list[dict[str, Any]] = []
                    # A shorter query often succeeds when the full one is throttled.
                    for term in (f"{artist['name']} {track}", track):
                        results = search(client, term, args.country)
                        if results:
                            break
                    candidates = [
                        (score(item, artist["name"], track), item) for item in results
                    ]
                    candidates = [
                        (points, item) for points, item in candidates if points > -100
                    ]
                    if candidates:
                        best = max(candidates, key=lambda pair: pair[0])[1]
                        row.update(
                            itunes_track_id=str(best.get("trackId") or ""),
                            release_year=release_year(best),
                            cover_url=cover_url(best),
                            matched_artist=str(best.get("artistName") or ""),
                            matched_track=str(best.get("trackName") or ""),
                        )
                        found += 1
                    time.sleep(args.delay)
                output_rows.append(row)
                if not row["itunes_track_id"]:
                    print(f"  sem match: {artist['name']} — {track}", file=sys.stderr)

    with args.output.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(output_rows)

    print(f"artistas processados: {len(artists)}")
    print(f"faixas resolvidas no iTunes: {found}/{len(output_rows)}")
    print(f"arquivo gerado: {args.output}")


if __name__ == "__main__":
    main()
