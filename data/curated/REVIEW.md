# Revisão do catálogo — 19/11/2026

Critério adotado para `debut_year`: **ano do primeiro álbum de estúdio oficial**. Não contam ano de formação, primeiro single, EP, mixtape, álbum ao vivo nem carreira em banda/grupo anterior.

## Inconsistências corrigidas

### Ano de estreia

| Artista | Antes | Depois | Fonte |
| :--- | ---: | ---: | :--- |
| Charlie Brown Jr. | 1992 | 1997 | [Discografia](https://en.wikipedia.org/wiki/Charlie_Brown_Jr._discography) — *Transpiração Contínua Prolongada* |
| Zé Ramalho | 1979 | 1978 | [Wikipédia](https://pt.wikipedia.org/wiki/Z%C3%A9_Ramalho_(%C3%A1lbum)) — álbum homônimo |
| Djavan | 1978 | 1976 | [Wikipédia](https://pt.wikipedia.org/wiki/Djavan) — *A Voz, o Violão, a Música de Djavan* |
| Gilberto Gil | 1968 | 1967 | [Wikipédia](https://pt.wikipedia.org/wiki/Louva%C3%A7%C3%A3o) — *Louvação* |
| Os Paralamas do Sucesso | 1984 | 1983 | [Wikipédia](https://pt.wikipedia.org/wiki/Cinema_Mudo_(%C3%A1lbum)) — *Cinema Mudo* |
| Elis Regina | 1963 | 1961 | [Wikipédia](https://pt.wikipedia.org/wiki/Elis_Regina) — *Viva a Brotolândia* |
| Bon Iver | 2008 | 2007 | [Wikipédia](https://en.wikipedia.org/wiki/For_Emma,_Forever_Ago) — lançamento independente em 2007; relançamento pela Jagjaguwar em 2008 |

### Nome do artista

`Paralamas do Sucesso` → **`Os Paralamas do Sucesso`**, nome oficial e também o usado no iTunes. A mudança de `normalized_name` deixou um artista órfão no banco; `import_catalog.py` agora remove artistas e etiquetas que não estão mais no CSV.

### Faixas alternativas sem `trackId`

As 12 faixas escolhidas na curadoria inicial não existiam no iTunes (ou casavam com covers de outros artistas). Todas foram substituídas por faixas reais do próprio artista:

| Artista | Antes | Depois |
| :--- | :--- | :--- |
| Os Mutantes | A Minha Mente | A Minha Menina |
| Os Paralamas do Sucesso | Lá Vai o Ouriço | Lanterna dos Afogados |
| Kid Abelha | Como Se Chama Amor | Como Eu Quero |
| RPM | Alvorada Vermelha | Olhar 43 |
| Rita Lee | Lar do Meu Coração | Lança Perfume |
| Chico Buarque | Genial | Geni e o Zepelim |
| Caetano Veloso | Só Me Chamar | Qualquer Coisa |
| Zé Ramalho | Chá de Sumiço | Admirável Gado Novo |
| Skank | Te Encontrar | Vamos Fugir |
| Charlie Brown Jr. | Papel Passado | Dias de Luta, Dias de Glória |
| O Rappa | Sempre | Minha Alma (A Paz Que Eu Não Quero) |
| Bon Iver | Holocene | Flume |

Resultado: **108/108 faixas** com `trackId` real.

## Observações (não corrigidas)

- `release_year` vem do `releaseDate` do iTunes da **gravação específica**, não da estreia do artista. Por isso 9 faixas principais têm ano muito posterior ao `debut_year`: Titãs (+14), Sepultura (+10), RPM (+23), Milton Nascimento (+12), João Gilberto (+40), Alceu Valença (+11), Red Hot Chili Peppers (+15), Michael Jackson (+10), Shakira (+14). Isso é esperado em relançamentos e coletâneas; o jogo usa `debut_year` na coluna "Estreia" e `release_year` na coluna "Faixa" (`game.md` §5).
- Nenhum artista da categoria `dupla` no catálogo (o campo existe, mas não é usado).
- Os 13 artistas de rock internacional e 15 dos 16 de pop/indie foram revisados e estavam corretos (exceto Bon Iver, acima).

## Estado após a revisão

`5 gêneros · 54 artistas · 135 vínculos · 108 faixas (54 principais) · 54 artistas elegíveis`.
O import é idempotente e o CSV continua sendo a única fonte da verdade.

Cada artista passou a ter um `artist_key` estável (`legiao-urbana-br`, `the-weeknd-us`, ...), e `tracks.csv` referencia esse valor em vez do nome. Assim, artistas homônimos de países diferentes não têm suas faixas misturadas; o formato está documentado em `README.md`.
