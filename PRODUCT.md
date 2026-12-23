# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Brazilians who like music, in two groups that weigh the same in design decisions:

- Casual players who play a few minutes a day, mostly on their phones, and share their result with friends.
- Dedicated music fans who play to challenge themselves, on phones or computers.

The job: recognize an artist from short clips of their songs and work out who it is with the clues.

## Product Purpose

WhoSing is a daily music guessing game in Brazilian Portuguese, at whosing.com.br.

- **Modes:** Nacional (Brazilian artists) and Internacional (everyone else).
- **Daily challenges:** each mode has 3 challenges a day. They are the same for every player and change at midnight, Brasília time.
- **Clips:** each challenge has 8 players. Each one plays 2 seconds of a different song by the secret artist.
- **Guesses:** the player has 8 attempts. A wrong guess unlocks the next clip and adds a row of clues.
- **End:** finishing a challenge reveals the artist with the full songs, and the day ends with a shareable summary.

Success means people find it fun and fair, come back every day, and share their results.

Real-play numbers before the December 2026 changes: 64% win rate in Nacional and 29% in Internacional. Players who won usually won by about the 3rd attempt. That showed the game rewarded recognizing the song much more than deducing from the clues, and that it was too hard. That is why the rules changed.

## Positioning

Audio comes first, and a clue grid backs it up. You listen to real song previews and compare each guess on five clues. The catalog is curated by hand for the Brazilian public, and Nacional has its own mode. The shared daily challenge lets friends compare results.

## Operating Context

- **The daily ritual:** open the site, play the 3 challenges of a mode, and share the summary (usually on WhatsApp).
- **Playing:** listening happens in short bursts. The player replays clips, types a guess with autocomplete, and reads the clue grid.
- **Sessions:** sessions are anonymous, with no login. Statistics live only in the browser.

## Capabilities and Constraints

- **Clue columns:**
  - Gênero (genre), Estado or País (state or country), Formação (solo, duo or band): green or gray.
  - Década (decade): green, yellow for the neighboring decade, and an arrow.
  - Popularidade (popularity, from Deezer fans): "Mais popular" (more popular) or "Menos popular" (less popular), with an arrow. Yellow within 1.5×; green only for the secret artist.
- **Dica (hint):** costs an attempt. It reveals a column the player doesn't have green yet, in a random order that is the same for everyone in that challenge. After all the columns, it reveals the first letter of the name. It is not allowed on the last attempt, and it becomes "Pular" (skip) when nothing is left to reveal.
- **Clip order:** the most famous song plays first.
- **Answer and search lists:** the answer comes only from artists that can be drawn (about 240 Nacional and 320 Internacional). The search accepts about 1,480 artists.
- **Search display:** the search shows only artist names. Showing artist data in it was rejected as too much on screen.
- **Secrets on the server:** everything secret stays on the server and is revealed only at the end.
- **Fixed content:** the routes `/nacional` and `/internacional`; static pages (como jogar, sobre, perguntas frequentes, privacidade, termos, contato); a dark theme by default plus a light theme.
- **Language:** the site is in Portuguese (PT-BR) only.
- **Terminology:** see GLOSSARY.md. The terms are Modo, Desafio, Artista secreto, Palpite, Pista, Dica, Trecho, Dia perfeito.

## Brand Commitments

- **Name:** WhoSing.
- **Voice:** light and playful PT-BR, with short, informal lines ("Bora jogar", "Errou!").
- **Ads:** the layout must leave room for ads. The site is being prepared for Google AdSense approval.
- **Visual identity:** the current logo, the dark "show night" look and the clue colors are not binding commitments.

## Evidence on Hand

- Real aggregate play numbers per challenge, in the D1 `resumos` table.
- Feedback from friends and players that the game is too hard. It is informal, with no written quotes.
- No testimonials, press or user counts to cite. Don't make any up.

## Product Principles

- Audio is the star; clues help you deduce, they are not homework.
- Fair for everyone: the same challenge, and hints that are the same for everyone, so results can be compared.
- Approachable for casual players without boring dedicated fans.
- Never give away the answer before the end, not even in the code sent to the browser.
