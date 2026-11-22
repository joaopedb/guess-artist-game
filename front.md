# Design e Frontend — Especificação v1

> Status: **decisões fechadas** em 2026-11-18.
> Regras: `game.md` · Stack: `stack.md` · Arquitetura: `architecture.md` · Visão: `product.md`
> Este documento define **como o jogo aparece e se comporta**. Em caso de conflito com a visão original, prevalece aqui (e em `game.md` para regras).

---

## 1. Inspirações e o que foi aproveitado

| Referência | Aproveitado | **Não** copiado |
| :--- | :--- | :--- |
| **Heardle** / heardle.live | Player central, autocomplete, progressão do trecho, 6 tentativas, foco no áudio | Marca, nome, modelo de 1 segundo, SoundCloud |
| **Wordle / NYT Games** | Grid de resultados, revelação escalonada, resumo em texto, modal de fim | Streaks/estatísticas (fora de escopo), dependência de cor sem texto |
| **Termo** | Grid compartilhável em emoji, linguagem PT-BR informal, hábito diário | Identidade própria |
| **Spotify** | Tema near-black, elevação por brilho, botões pill, tipografia compacta, acento funcional, capa como fonte de cor | ❗ Logotipo, nome, fonte Circular (proprietária) e o verde como cor de ação |
| **Material Dark** | Texto 87%/60%/38%, superfícies em cinza, contraste AA | Paleta genérica sem personalidade |

Links úteis: [Wordle UX](https://uxdesign.cc/wordle-ux-sometimes-a-game-just-feels-good-8749b26834ef) · [Wordle e daltonismo](https://www.theverge.com/23650428/colorblindness-design-ui-accessibility-wordle) · [Spotify Design Guidelines](https://developer.spotify.com/documentation/design) · [Material Dark Theme](https://m2.material.io/design/color/dark-theme.html)

---

## 2. Princípios de design

1. **Áudio primeiro:** o player é o elemento mais visível; nada compete com ele.
2. **Mobile-first, uma coluna:** o jogo é casual e acontece no celular.
3. **Dark cinematográfico:** fundo `#121212`, superfícies mais claras, capa do álbum traz a cor.
4. **Cor nunca sozinha:** toda célula tem cor **+ ícone** (`✓`, `≈`, `✕`) e seta (`↑`/`↓`) quando aplicável.
5. **Sem fricção:** sem login e sem onboarding longo; "como jogar" é um link discreto.
6. **Feedback rápido:** resultado em < 200 ms, com animação curta.
7. **Respeito ao usuário:** sem autoplay, sem sons agressivos, `prefers-reduced-motion` respeitado.

---

## 3. Estrutura da tela (desktop / tablet)

```
┌──────────────────────────────────────────────┐
│  🎵 NOME DO JOGO            [?] [⚙]          │  header
│  Quarta, 18 de novembro                      │
├──────────────────────────────────────────────┤
│  [ Rock ] [ Pop ] [ Indie ] [ Brasil ] [Geral]│  chips de categoria
├──────────────────────────────────────────────┤
│            ┌──────────────────┐              │
│            │   capa do álbum  │              │  player
│            └──────────────────┘              │
│               ▶  ▬▬▬▬▬───────                │  progresso
│            "2s liberados de 30s"             │
│            "6 tentativas restantes"          │
├──────────────────────────────────────────────┤
│  🔎 Digite um artista...                     │  combobox local
│  [ Chutar ]                                  │
├──────────────────────────────────────────────┤
│  #  | NOME | GÊNERO | ESTREIA | FAIXA | PAÍS | FORMAÇÃO │  grid 6×6
│  1  |  ✕   |   ≈    |  ↓ 1982 | ↑ 85  |  ≈   |    ✓    │
│  2  |  ✓   |   ✓    |    ✓    |   ✓   |  ✓   |    ✓    │
├──────────────────────────────────────────────┤
│  [ Compartilhar ]          [ Como jogar ]    │  rodapé
└──────────────────────────────────────────────┘
```

O grid tem **6 colunas** (nome, gênero, ano de estreia, ano da faixa, país, formação) e **6 linhas** (uma por tentativa), conforme `game.md`.

---

## 4. Identidade visual (tokens)

| Token | Valor | Uso |
| :--- | :--- | :--- |
| `bg-base` | `#121212` | Fundo da página |
| `bg-surface` | `#181818` / `#1f1f1f` | Cards e elevação (por brilho, não sombra) |
| `text-primary` | `#ffffff` | Títulos e valores |
| `text-secondary` | `#b3b3b3` (~60%) | Labels e metadados |
| `text-tertiary` | `#727272` (~38%) | Desabilitados |
| `accent` | **`#7c5cff`** (roxo) | Play, CTA, aba ativa, foco — **nunca** resultado |
| `accent-hover` | `#6a4ae6` | Hover/pressed |
| `result-correct` | `#3ddc84` + texto `#07140d` | "Acertou" (✓) |
| `result-partial` | `#ffc857` + texto `#1a1200` | "Próximo" (≈) |
| `result-wrong` | `#4b5563` + texto `#ffffff` | "Incorreto" (✕) |
| `radius` | 8px cards, pill (9999px) botões, 50% play | |
| `spacing` | 4 / 8 / 12 / 16 / 24 / 32 | Escala única |
| `shadow` | `rgba(0,0,0,.5) 0 8px 24px` | Só em elementos elevados (modal) |
| `font` | `Inter`, fallback `system-ui, -apple-system, Arial` | Acentos PT-BR garantidos; self-hospedar com subconjuntos `latin` e `latin-ext` (ver §11) |

**Nota de implementação:** validar o contraste AA (4.5:1 texto normal, 3:1 gráficos) com um verificador quando os tokens virarem CSS. A combinação "texto escuro sobre verde/âmbar claros" e "branco sobre cinza escuro" foi escolhida justamente para isso.

**Armadilha evitada:** o verde `#1ed760` do Spotify **não** é usado como cor de ação — ele se confundiria com o verde de "acertou". Ações são roxas.

---

## 5. Componentes

| Componente | Papel |
| :--- | :--- |
| `AppHeader` | Nome do jogo, data local em PT-BR, links "como jogar" e ajustes |
| `CategoryTabs` | Chips das 5 categorias; ativa recebe `accent` |
| `AudioPlayer` | Capa (só após o fim), play/pause circular, barra de progresso, contador `Xs de 30s`, tentativas restantes |
| `SearchCombobox` | Input + lista local; setas/Enter/Esc; nomes duplicados com `(País)` |
| `GuessGrid` | 6×6 no desktop; vira cartões no mobile |
| `ResultCell` | Cor + ícone + texto curto (`↑ maior`, `↓ menor`, `≈ próximo`, `✓`, `✕`) |
| `RevealModal` | Fim de jogo: artista, faixa, capa, player com os 30s completos e share, sobre o grid |
| `ShareButton` | Copia `X/6` + grid de emojis, **sem nome do secreto** |
| `HowToPlayDialog` | Regras resumidas, com foco na progressão do áudio |

**Nota de implementação (F3):** `AudioPlayer` aponta um único `<audio>` para
`/api/audio/{track_id}` e intercepta `timeupdate`/`ended` para pausar e rebobinar
no limite liberado — o replay do trecho é ilimitado. `Espaço` alterna play/pause
quando o foco não está em input/botão. Se o servidor responder sem preview, o
componente mostra “Sem áudio hoje — use as pistas abaixo.” Na revelação,
`RevealModal` usa `reveal.preview_url` (URL oficial da Apple, já em cache) num
`<audio controls>` com os 30s completos; a capa do iTunes é exibida apenas nesse
momento para não entregar o artista antes da hora.

---

## 6. Interações e microanimações

- **Revelação:** células "viram" com ~120 ms de atraso entre si (efeito Wordle).
- **Play:** barra de progresso animada; para junto com o limite de segundos.
- **Fim de jogo:** `RevealModal` abre com fade curto; o grid permanece visível ao fundo.
- **Atalhos:** `Espaço` = play/pause, `Enter` = chutar, `Esc` = fechar modal.
- **`prefers-reduced-motion`:** todas as animações viram transições instantâneas.
- **Só animar o que mudou:** a linha nova do grid entra animada; as linhas antigas ficam paradas (ver §11).
- **Erros:** retry inline, sem perder o que foi digitado.

---

## 7. Responsividade

### Mobile (< 480px)
Cada tentativa vira um **cartão** com rótulos escritos — sem scroll horizontal:

```
┌──────────────────────────────┐
│ Tentativa 1                  │
│ Nome       ✕  Legião Urbana  │
│ Gênero     ≈  Rock           │
│ Estreia    ↓  1982           │
│ Faixa      ↑  1985           │
│ País       ≈  Brasil         │
│ Formação   ✓  Banda          │
└──────────────────────────────┘
```

Técnica sugerida: cada célula leva `data-rotulo="Gênero"` e o rótulo aparece via `::before { content: attr(data-rotulo) }` no CSS mobile — o mesmo HTML serve para desktop e celular (ver §11).

### Tablet (480–900px) e desktop (> 900px)
Coluna central com `max-width: 720px`, grid 6×6 completo, sem sidebar.

---

## 8. Acessibilidade (WCAG 2.2 AA)

- Contraste mínimo 4.5:1 para texto e 3:1 para elementos gráficos. ✅
- Cor **+ ícone + texto** em toda célula. ✅
- `aria-live="polite"` anunciando cada resultado. ✅
- Foco visível (`accent`) e navegação completa por teclado. ✅
- Sem autoplay; somente após gesto do usuário. ✅
- `prefers-reduced-motion` respeitado. ✅
- Modal com `role="dialog"`, `aria-modal` e foco preso (focus trap). ✅

---

## 9. Estados e mensagens

| Estado | Texto |
| :--- | :--- |
| Carregando desafio | "Preparando o som do dia…" |
| iTunes falhou antes do 1º palpite | "Trocando a faixa…" |
| iTunes falhou após começar | "Sem áudio hoje — use as pistas abaixo." |
| Palpite repetido | "Você já tentou esse artista." |
| Nenhum artista no autocomplete | "Nenhum artista elegível encontrado." |
| Vitória | "Você descobriu em 3/6!" |
| Derrota | "O artista era …" |

---

## 10. Decisões fechadas

- [x] Dark cinematográfico (`#121212`)
- [x] Cor de ação roxa `#7c5cff` (não verde)
- [x] Grid verde / âmbar / cinza com ícones (paleta mantida em `game.md`)
- [x] Inter com fallback system
- [x] Grid em cartões no mobile
- [x] Animação leve e escalonada, com reduced motion
- [x] Capa do iTunes com fallback de gradiente + iniciais
- [x] Revelação em modal sobre o grid
- [x] Bootstrap único ao abrir: catálogo + 5 categorias; digitar filtra localmente e a virada do dia refaz o bootstrap

**Fora de escopo da v1:** tema claro, streaks/estatísticas, animações elaboradas (confete/flip 3D), telas separadas de revelação.

**Microajustes a validar na implementação (não são decisões em aberto):**
- contraste real dos tokens no navegador;
- delay ideal de 120 ms por célula;
- queda do fallback de capa;
- comportamento do combobox em leitores de tela.

---

## 11. Ideias extraídas do projeto `jornada-clt` (refinamentos adotados)

Fonte: `/home/jpedro/Área de trabalho/Repositórios/jornada-clt` — especialmente `site/src/estilo.css`, `site/src/app.js`, `docs/adr/0002` e `site/assets/fontes/fontes.css`. É uma ferramenta de CLT, não um jogo, mas os padrões de front transferem bem.

| Ideia | Como aparece lá | Aplicação no nosso jogo |
| :--- | :--- | :--- |
| **Tokens de movimento** | `--rapido: .15s`, `--medio: .3s`, `--curva: cubic-bezier(.2,.8,.2,1)` (`estilo.css:44-46`) | Substituir os valores soltos por 3 tokens Únicos, reusados em hover, reveal e modal |
| **Stagger por CSS custom property** | `style="--ordem:N"` + `animation-delay: calc(var(--ordem) * 60ms)` (`estilo.css:416`, `app.js:561`) | Cada célula da nova linha recebe `--ordem`; sem `setTimeout` em JS |
| **Animar só o que mudou** | `Map` guarda o último veredito; a classe `.mudou` só entra quando o resultado muda (`app.js:32`, `app.js:444`) | Ao chutar, só a linha nova entra animada; as anteriores ficam paradas — evita "repiocar" o grid inteiro |
| **Ícone que se desenha** | `stroke-dasharray: 26` + animação de `stroke-dashoffset` no ✓ da vitória (`estilo.css:377-379`) | Na revelação, o ✓ do acerto se desenha; no erro, apenas um pulso curto |
| **Pulso com anel** | `@keyframes pulso` com `box-shadow: 0 0 0 6px var(--anel-pulso)` (`estilo.css:94-98`) | Destacar a linha recém-revelada sem confete |
| **Barra com marcador de limite** | `.barra-cheia` anima `width`; `.barra-limite` anima `left` (`estilo.css:393-403`) | Nossa barra de áudio: parte preenchida = trecho liberado; marcador = até onde o jogador pode ouvir |
| **Cartões mobile com `data-rotulo`** | `thead` escondido, `tr` vira `grid`, `td::before { content: attr(data-rotulo) }` (`estilo.css:616-633`) | Exatamente a técnica dos nossos cartões de tentativa — um único HTML para desktop e mobile |
| **Abas com indicador animado** | `button::after` com `transform: scaleX(0→1)` e `aria-current="page"` (`estilo.css:178-185`) | Alternativa ao chip preenchido para as categorias, com estado semântico |
| **Sprite SVG único** | `<symbol>` no topo do `index.html`, ícones com traço 1,75 e pontas arredondadas (`index.html:19-44`) | Evita biblioteca de ícones; ✓/≈/✕/↑/↓/play/share saem do mesmo sprite |
| **Dialog nativo** | `showModal()`, fecha clicando fora, remove do DOM no `close`, `aria-labelledby` (`app.js:102-117`) | Substitui um componente de modal próprio no `RevealModal` |
| **Toast com `role="status"`** | Mensagem flutuante removida após 4 s (`app.js:120-123`) | Feedback de "chute repetido" e "sem áudio hoje" |
| **Foco global consistente** | `:where(a, button, input, ...):focus-visible` com `outline` + `outline-offset` (`estilo.css:74-78`) | Aplicar a mesma regra em vez de foco por componente |
| **Empty state com ícone em anel** | Círculo 64px com `box-shadow: 0 0 0 8px` (`estilo.css:287-294`) | Estado "nenhum artista elegível encontrado" no autocomplete |
| **Fontes self-hosted com `unicode-range`** | `latin` + `latin-ext`, `font-display: swap`, `preload` no HTML, licenças OFL (`fontes.css:1-11`) | Hospedar Inter localmente para acentos PT-BR sem depender de CDN |
| **Reduced motion global** | `animation-duration: .01ms !important` em `*` (`estilo.css:636-642`) | Reforça nossa regra já existente |

**Validação da nossa escolha:** o ADR-0002 daquele projeto chega à mesma conclusão que nós — a cor de marca **não pode** ser verde nem vermelho porque essas cores são semânticas (Conforme/Infração). Lá eles escolheram azul+amarelo; aqui escolhemos roxo para não colidir com verde/âmbar/cinza do grid.

**Não vamos importar:** tema claro, estilo de tabela, cabeçalho sticky, stylesheet de impressão e o tutorial de 5 passos. São específicos da ferramenta de CLT.

