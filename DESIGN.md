---
name: WhoSing
description: Jogo diário de adivinhar quem canta, impresso como uma revistinha de cifras de banca.
colors:
  amarelo-capa: "oklch(88% 0.17 95)"
  tinta-capa: "oklch(22% 0.03 90)"
  reticula-capa: "oklch(22% 0.03 90 / 0.16)"
  papel-grafite: "oklch(20.5% 0.004 85)"
  caixa-grafite: "oklch(24% 0.005 85)"
  caixa-funda-grafite: "oklch(27% 0.006 85)"
  sobreposto-grafite: "oklch(31% 0.007 85)"
  fio-grafite: "oklch(37% 0.006 85)"
  tinta-clara: "oklch(93% 0.012 90)"
  tinta-media: "oklch(78% 0.01 90)"
  tinta-apagada: "oklch(66% 0.01 90)"
  vermelho-banca: "oklch(54% 0.215 27)"
  vermelho-texto: "oklch(72% 0.17 27)"
  verde-acerto: "oklch(72% 0.15 150)"
  verde-acerto-tinta: "oklch(20% 0.05 150)"
  ambar-perto: "oklch(84% 0.15 85)"
  ambar-perto-tinta: "oklch(24% 0.06 85)"
  marca-texto: "oklch(88% 0.17 95 / 0.13)"
  marca-texto-fio: "oklch(88% 0.17 95 / 0.7)"
  papel-jornal: "oklch(95.5% 0.014 90)"
  caixa-jornal: "oklch(98.5% 0.006 90)"
  caixa-funda-jornal: "oklch(92.5% 0.016 90)"
  sobreposto-jornal: "oklch(99.5% 0.003 90)"
  fio-jornal: "oklch(80% 0.015 85)"
  tinta-escura: "oklch(21% 0.012 85)"
  tinta-media-jornal: "oklch(38% 0.012 85)"
  tinta-apagada-jornal: "oklch(46% 0.012 85)"
  vermelho-banca-jornal: "oklch(52% 0.21 27)"
  vermelho-texto-jornal: "oklch(50% 0.2 27)"
  verde-acerto-jornal: "oklch(70% 0.16 150)"
  ambar-perto-jornal: "oklch(85% 0.15 85)"
  marca-texto-jornal: "oklch(88% 0.17 95 / 0.35)"
  marca-texto-fio-jornal: "oklch(62% 0.14 85)"
  marca-rotulo-jornal: "oklch(42% 0.1 80)"
  aviso-jornal: "oklch(46% 0.12 70)"
typography:
  logo:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "66px"
    fontWeight: 900
    lineHeight: 0.82
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "28px"
    fontWeight: 900
    lineHeight: 0.92
    fontVariation: "'wdth' 106"
  headline-pagina:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "48px"
    fontWeight: 900
    lineHeight: 0.95
    fontVariation: "'wdth' 106"
  title:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "23px"
    fontWeight: 900
    lineHeight: 1
    fontVariation: "'wdth' 106"
  numeral:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "28px"
    fontWeight: 900
    lineHeight: 0.9
    fontVariation: "'wdth' 106"
  botao:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "20px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.02em"
    fontVariation: "'wdth' 106"
  body:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  body-materia:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  celula:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.15
  label:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.06em"
  cifra:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1
rounded:
  selo: "4px"
  in: "6px"
  controle: "8px"
  card: "10px"
  modal: "12px"
  redondo: "50%"
spacing:
  pad: "16px"
  pad-modal: "22px"
  coluna: "28px"
  margem-pc: "32px"
  margem-celular: "14px"
  fio-grosso: "3px"
components:
  capa:
    backgroundColor: "{colors.amarelo-capa}"
    textColor: "{colors.tinta-capa}"
    padding: "14px 32px 0"
  aba-modo-ativa:
    backgroundColor: "{colors.papel-grafite}"
    textColor: "{colors.tinta-clara}"
    rounded: "6px 6px 0 0"
    padding: "13px 22px 14px"
  tocando-agora:
    backgroundColor: "{colors.vermelho-banca}"
    textColor: "#fff"
    rounded: "{rounded.card}"
    padding: "14px 16px 14px 14px"
  pad-acorde:
    backgroundColor: "{colors.caixa-grafite}"
    textColor: "{colors.tinta-clara}"
    rounded: "{rounded.controle}"
    padding: "12px 8px 8px"
  pad-acorde-tocando:
    backgroundColor: "{colors.vermelho-banca}"
    textColor: "#fff"
  campo-busca:
    backgroundColor: "{colors.caixa-grafite}"
    textColor: "{colors.tinta-clara}"
    rounded: "{rounded.controle}"
    height: "54px"
    padding: "0 14px"
  chip-inicial:
    backgroundColor: "{colors.amarelo-capa}"
    textColor: "{colors.tinta-capa}"
    typography: "{typography.cifra}"
    rounded: "{rounded.selo}"
    padding: "4px 10px 2px"
  botao-primario:
    backgroundColor: "{colors.tinta-clara}"
    textColor: "{colors.papel-grafite}"
    typography: "{typography.botao}"
    rounded: "{rounded.controle}"
    height: "56px"
  botao:
    backgroundColor: "transparent"
    textColor: "{colors.tinta-clara}"
    rounded: "{rounded.controle}"
    padding: "10px 18px"
    height: "48px"
  celula-acertou:
    backgroundColor: "{colors.verde-acerto}"
    textColor: "{colors.verde-acerto-tinta}"
    typography: "{typography.celula}"
    rounded: "{rounded.in}"
  celula-perto:
    backgroundColor: "{colors.ambar-perto}"
    textColor: "{colors.ambar-perto-tinta}"
    typography: "{typography.celula}"
    rounded: "{rounded.in}"
  celula-errou:
    backgroundColor: "{colors.caixa-grafite}"
    textColor: "{colors.tinta-media}"
    typography: "{typography.celula}"
    rounded: "{rounded.in}"
  celula-dica:
    backgroundColor: "{colors.marca-texto}"
    textColor: "{colors.tinta-clara}"
    rounded: "{rounded.in}"
  dialogo:
    backgroundColor: "{colors.caixa-grafite}"
    textColor: "{colors.tinta-clara}"
    rounded: "{rounded.modal}"
    padding: "{spacing.pad-modal}"
    width: "min(560px, calc(100vw - 24px))"
---

# Design System: WhoSing

## Overview

**Creative North Star: "A Revistinha de Cifras de Banca"**

O jogo é uma revistinha de cifras aberta sobre a mesa. A capa é uma faixa amarela de banca com retícula de impressão no canto; o miolo é papel grafite (tema padrão) ou papel-jornal (tema claro) impresso em tinta quente. Os trechos de áudio são diagramas de acorde, os palpites são cifras impressas numa tabela, o dia é uma "edição" com três desafios. Tudo parece tinta chapada em papel: réguas grossas sob os títulos, caixas de canto curto, contornos tracejados para o que está trancado ou foi revelado por Dica.

A cor é parcimoniosa e com função. O amarelo de capa é a identidade e o marca-texto; o vermelho de banca é a cor do que está tocando agora e da marca; verde e âmbar existem só para o veredito de um palpite. A tipografia carrega o resto: uma grotesca pesada e larga (Anybody) em caixa alta para capa e títulos, uma grotesca de impresso (Libre Franklin) para o texto e a interface, e Courier Prime como camada de cifra: rótulos, cabeçalhos de coluna e a inicial revelada, como os acordes datilografados da revistinha.

O sistema rejeita a linguagem de boate neon que o WhoSing usava antes: nada de magenta, roxo escuro, brilho (glow), cartões de vidro ou Bebas Neue.

**Key Characteristics:**
- Capa amarela fixa nos dois temas, com retícula de pontos e logo WHOSING com SING em vermelho.
- Títulos de seção em Anybody caixa alta estreita sobre régua de tinta de 3px.
- Papel chapado: caixas planas separadas por fio fino, sombra só em camadas flutuantes.
- Cantos curtos de papel impresso (4 a 12px).
- Tracejado para trancado ou vazio; contorno fino amarelo na ficha de Dicas; traço de marca-texto amarelo sob tudo que a Dica revelou.
- Um único movimento da casa: saída exponencial.

## Colors

Paleta de banca: papel neutro quente (grafite ou jornal), uma capa amarela saturada, um vermelho de impressão e um par verde/âmbar reservado ao veredito.

### Primary
- **Amarelo de Capa** (oklch(88% 0.17 95)): fundo da capa (topo do jogo e das páginas), chip da inicial, aviso flutuante, seleção de texto, anel de foco no tema escuro, base do marca-texto. Igual nos dois temas.
- **Tinta de Capa** (oklch(22% 0.03 90)): todo texto e ícone sobre o amarelo; fundo do botão "Jogar" das páginas estáticas. A retícula da capa é essa tinta a 16% (oklch(22% 0.03 90 / 0.16)).

### Secondary
- **Vermelho de Banca** (escuro oklch(54% 0.215 27); claro oklch(52% 0.21 27)): fundo do bloco "Tocando agora", pad que está tocando, selo NOVO do pad, SING do logo, régua do desafio ativo, botão de faixa tocando na revelação, barra "minha" da distribuição, quadradinho antes do h2 das matérias e o 404. Texto sobre ele é sempre branco (#fff).
- **Vermelho Texto** (escuro oklch(72% 0.17 27); claro oklch(50% 0.2 27)): o vermelho legível sobre o papel: links, borda e diagrama do pad atual, cursor do campo, ícones do menu e dos passos, placar perdido.

### Tertiary (só veredito)
- **Verde Acerto** (escuro oklch(72% 0.15 150); claro oklch(70% 0.16 150)) com tinta oklch(20% 0.05 150): célula e legenda "acertou", selo de desafio vencido, resultado "venceu".
- **Âmbar Perto** (escuro oklch(84% 0.15 85); claro oklch(85% 0.15 85)) com tinta oklch(24% 0.06 85): célula e legenda "perto".
- **Errou**: a própria caixa do papel com fio fino e tinta média; não tem cor própria.
- **Marca-texto** (escuro oklch(88% 0.17 95 / 0.13) com fio oklch(88% 0.17 95 / 0.7); claro oklch(88% 0.17 95 / 0.35) com fio oklch(62% 0.14 85) e rótulo oklch(42% 0.1 80)): fundo e contorno tracejado das células reveladas por Dica. No escuro o rótulo "Dica" usa o Amarelo de Capa.
- **Aviso** (escuro = Amarelo de Capa; claro oklch(46% 0.12 70)): texto de "última tentativa".

### Neutral
Tema escuro, **papel grafite** (padrão, `color-scheme: dark`):
- **Papel** (oklch(20.5% 0.004 85)): fundo da página e do campo da aba ativa.
- **Caixa impressa** (oklch(24% 0.005 85)): pads, campo de busca, ficha de Dicas, célula "errou", diálogos e menu.
- **Caixa funda** (oklch(27% 0.006 85)): pad atual, selos neutros, hover.
- **Sobreposto** (oklch(31% 0.007 85)): lista de sugestões.
- **Fio** (oklch(37% 0.006 85)): todas as linhas finas, bordas de pad, tracejados neutros.
- **Tinta** (oklch(93% 0.012 90)), **tinta média** (oklch(78% 0.01 90)), **tinta apagada** (oklch(66% 0.01 90)).

Tema claro, **papel-jornal** (`:root[data-tema="claro"]`, só por escolha do jogador): papel oklch(95.5% 0.014 90), caixa oklch(98.5% 0.006 90), caixa funda oklch(92.5% 0.016 90), sobreposto oklch(99.5% 0.003 90), fio oklch(80% 0.015 85), tinta oklch(21% 0.012 85), tinta média oklch(38% 0.012 85), tinta apagada oklch(46% 0.012 85).

Véus de hover (`--veu-1/2/3`) são a tinta do tema a 5%, 8–9% e 13–14%; o fundo dos diálogos é oklch(10% 0.004 85 / 0.72) no escuro e oklch(25% 0.02 85 / 0.4) no claro.

### Named Rules
**A Regra do Marca-texto.** Tudo que uma Dica revelou ganha um traço de marca-texto amarelo (faixa de 0.3em logo abaixo da palavra, uma por linha), com o texto em tinta plena. O bloco amarelo cheio é exclusivo da inicial. Uma Dica nunca usa o verde de acerto nem o âmbar de perto, nem a forma de célula preenchida: o jogador precisa distinguir pista de palpite certo num relance.

**A Regra do Veredito.** Verde, âmbar e neutro só aparecem como veredito de um palpite (células, legenda, selos e placares de resultado), e cada veredito leva ícone e texto além da cor.

**A Regra da Capa Fixa.** O amarelo de capa e sua tinta são os mesmos nos dois temas; só o miolo troca de papel.

## Typography

**Display Font:** Anybody (variável, peso 100–900, largura 50–150%), com fallback "Arial Narrow", sans-serif. Grotesca pesada de capa de revista, sempre em peso 900, caixa alta e com `font-stretch` explícito: 112% só no logo, 78–90% em títulos, numerais e botão principal.
**Body Font:** Libre Franklin (400–900), com fallback system-ui, sans-serif. Grotesca de jornal e revista de banca, com mais tinta que uma sans de interface; faz interface, células e matérias.
**Miúdo Font:** Barlow Condensed 500/600, com fallback "Arial Narrow", sans-serif. A camada miúda, condensada de revista de música: "Nº palpite" (600 15px), créditos do rodapé (500 16px) e o campo de busca "Quem canta?" (600 20px, texto e placeholder).

**Cifra Font:** Courier Prime 700, com fallback "Courier New", monospace. A camada de cifra: rótulos em caixa alta e a inicial revelada pela Dica.

As três famílias são servidas pelo próprio site em woff2 (`app/src/styles/fontes/`), com `font-display: swap`.

### Hierarchy
- **Logo** (Anybody 900, 66px na capa do jogo, 44px nas páginas, 33px/30px no celular com largura 100%, line-height 0.82, tracking -0.01em, largura 112%): WHOSING com SING em vermelho de banca.
- **Largura dos títulos:** toda a Anybody de título usa `--largura` (106%), rimando com o logo a 112%. Nunca a ponta estreita da fonte, que vira o genérico "caixa alta condensada".
- **Título de página** (Anybody 900, 48px, line-height 0.95; 34px no celular): h1 das matérias, sobre régua de 3px. O 404 usa 120px.
- **Título de seção** (Anybody 900, 28px, line-height 0.92; 25px no celular): "Os trechos", "As cifras". "Quem canta?" usa 30px (27px no celular) com a régua seguindo à direita. h2 das matérias: 24px sobre régua de 3px do tamanho do texto.
- **Título** (Anybody 900, 22–23px, line-height 1): "Trecho N" no bloco tocando, títulos de diálogo (18px no celular). Artista na revelação: 38px (30px no celular).
- **Numeral** (Anybody 900, 28px, line-height 0.9): número dos pads (25px no celular), número do desafio (24px), placares e estatísticas (21–28px, `tabular-nums` nas estatísticas).
- **Botão principal** (Anybody 900, 22px, largura 90%, tracking 0.02em, caixa alta): "Adivinhar" e ações principais dos diálogos. O "Jogar" das páginas usa 18px (15px no celular).
- **Corpo** (Libre Franklin 400, 15px, line-height 1.45): interface. Matérias: 17px/1.5 (16px no celular), medida de 34em (~70 caracteres), itens de lista com 12px entre si; linha fina 19px/1.4 em 44ch. Negrito só para termos que aparecem na tela (Dica, Pular, Resumo do dia); o resto do destaque vai de marca-texto amarelo (`mark`).
- **Célula** (Libre Franklin 700, 14px, line-height 1.15; 12px no celular): valores das cifras.
- **Rótulo de cifra** (Courier Prime 700, 11.5–13px, line-height 1, tracking 0.02–0.08em, caixa alta, tinta apagada): cabeçalho das colunas, "Nesta edição", "Dicas", "Publicidade", rótulos dos diálogos, cabeçalho das tabelas e "Exemplo" nas matérias, selo "Dica". O selo "Novo" fica em Libre Franklin 800 10px.
- **Inicial** (Courier Prime 700, 32px na ficha de Dicas, 26px no celular, 16px no chip da busca).

### Named Rules
**A Regra da Grotesca Apertada.** Anybody aparece só em 900, caixa alta, com largura declarada; nunca em texto corrido, rótulo ou célula.

**A Regra da Camada de Cifra.** Courier Prime só aparece em rótulos curtos em caixa alta e na inicial revelada, como os acordes datilografados sobre a letra. Nunca em frases, parágrafos ou valores.

## Layout

Página centrada em até 1440px, com margem lateral de 32px no PC e 14px no celular (16px no rodapé e nas páginas a partir de 700px). Matérias estáticas usam coluna de 820px.

- **Miolo do jogo (PC ≥ 1400px):** grade `minmax(0, 1fr) 300px` com 28px de vão; dentro, o tabuleiro é `392px minmax(0, 1fr)` (trechos | cifras), também com 28px. A coluna dos trechos e o anúncio ficam `sticky` a 20px do topo. Sem anúncio configurado, o miolo vira uma coluna única de até 1140px, alinhada à esquerda, sem trilho vazio.
- **≤ 1400px:** trilho de anúncio de 160px; trechos com 372px.
- **≤ 1180px:** sem trilho; o anúncio desce para baixo do tabuleiro (faixa de até 728×100).
- **≤ 860px:** layout de celular: capa em duas linhas (logo e ícones em cima, abas de modo em largura total embaixo), chamada e data somem, desafios se distribuem na largura, tabuleiro em coluna única, cabeçalho da tabela some e cada palpite vira um cartão com o nome em cima e 5 células embaixo, anúncio em 336×250.
- **≤ 700px:** rodapé empilhado; matérias com margem de 16px e tabela de pistas convertida em lista.
- **≤ 420px:** some o número grande do desafio e a duração do trecho; rótulos dos desafios a 11.5px.

Ritmo de espaçamento: 4–6px entre células e pads apertados, 8–10px entre pads e controles, 14–16px dentro de blocos, 22px de respiro entre grupos (palpite, diálogos), 28px entre colunas.

## Elevation & Depth

Papel chapado. Caixas no miolo não têm sombra: a hierarquia vem da tonalidade (papel, caixa, caixa funda, sobreposto) e do fio fino de 1px. Sombra só em camadas que flutuam sobre a página e em dois objetos que pedem tato.

**Shadow Vocabulary:**
- `0 30px 80px var(--sombra-forte)`: diálogos.
- `0 18px 40px var(--sombra-forte)`: lista de sugestões e menu.
- `0 10px 30px var(--sombra-forte)`: aviso flutuante.
- `0 8px 18px -10px var(--sombra-forte)`: botão principal.
- `0 6px 16px -6px oklch(10% 0.05 27 / 0.6)`: botão redondo de play no bloco vermelho.
- `0 12px 30px -10px var(--sombra-forte)`: capa do artista na revelação.

`--sombra-forte` é oklch(0% 0 0 / 0.7) no escuro e oklch(25% 0.03 85 / 0.28) no claro.

**A Regra do Papel Chapado.** Se não flutua sobre a página, não tem sombra; separe com tom e fio.

## Shapes

Cantos curtos de papel impresso: 4px em selos, chips, legendas e células pequenas; 6px em células da tabela, caixas internas e topo das abas de modo; 8px em pads, campo, botões e lista; 10px em blocos (tocando agora, ficha de Dicas, cartão do palpite no celular, menu); 12px em diálogos. Ferramentas da capa, play e fechar são círculos.

Linhas: fio de 1px para separar; régua de tinta de 3px (`--fio-grosso`) sob todo título de seção e de página; régua de 4px em vermelho sob o desafio ativo; contorno de 2px em controles (pads, campo, botões, ícones da capa). Tracejado de 2px marca o que está trancado (pads 7 e 8), ainda oculto (coluna sem dica), vazio (tabela sem palpites) ou revelado por Dica. A retícula da capa é um padrão de pontos de 1.4px a cada 9px, esmaecido do canto superior direito.

## Components

### Capa (masthead)
Faixa amarela de banca no topo do jogo e de toda página. Grade `auto 1fr auto`: logo com a chamada ao lado (Libre Franklin 800, 11px, caixa alta, com fio de 2px à esquerda), abas de modo coladas na base, ferramentas à direita. Ferramentas são círculos de 42px (36px no celular) com contorno de 2px em tinta de capa; hover e aberto invertem para fundo tinta e ícone amarelo. Foco dentro da capa usa anel em tinta de capa.

### Abas de modo (Nacional / Internacional)
Abas de capa: Libre Franklin 800, 15px, caixa alta, padding 13px 22px 14px, cantos 6px só em cima. A ativa (`aria-current`) tem o fundo do papel do miolo e se liga a ele; as outras ficam no amarelo com véu de 10% de tinta no hover. No celular ocupam a largura toda, meio a meio.

### Índice "Nesta edição" (desafios)
Faixa sob a capa com o rótulo "Nesta edição", os três desafios e a data à direita, sobre fio de 1px. Cada desafio: numeral Anybody de 28px, "Desafio N" em Libre Franklin 800 13px caixa alta e linha de estado em 13px normal. O ativo ganha tinta plena e régua de 4px em vermelho de banca; vencido ou perdido mostra selo redondo de 22px (verde de acerto ou caixa funda).

### Título de seção
Título em Anybody sobre régua de 3px em tinta, com contador à direita em 14px tinta média e números em negrito ("6 de 8 liberados", "3 palpites · 2 dicas").

### Tocando agora
O bloco vermelho da página: fundo vermelho de banca, texto branco, cantos de 10px. Botão de play branco de 60px (54px no celular) com ícone vermelho, cresce 6% no hover e encolhe a 95% no clique; anel de foco branco. "Trecho N" em Anybody 26px, instrução em 14px e barra de progresso de 5px (branco sobre branco a 30%).

### Pads de acorde
Grade 4×2 com 10px de vão (8px no celular), proporção 1:1.1. Cada pad mostra um diagrama de acorde em SVG e o número em Anybody. Estados: normal (caixa impressa, contorno de 2px em fio, diagrama apagado a 75%); hover sobe 2px e o contorno vai para tinta média; clique 96%; atual (contorno e diagrama em vermelho texto sobre caixa funda); tocando (fundo vermelho de banca, conteúdo branco); carregando (diagrama respira); trancado (sem fundo, contorno tracejado, cadeado, diagrama a 25%); falhou (vermelho texto). Selo NOVO no canto: vermelho de banca, Libre Franklin 800 10px. Atalhos de teclado (Espaço, 1–8) aparecem em `kbd` só em telas com hover.

### Busca "Quem canta?" com chip da inicial
Campo de 54px, contorno de 2px em tinta média sobre caixa impressa, lupa à esquerda, texto Libre Franklin 500 17px. Foco: contorno amarelo de capa (no claro, tinta). Quando a Dica revela a inicial, um chip amarelo com a letra em Courier Prime 16px aparece dentro do campo como lembrete (o destaque principal fica na ficha de Dicas). Lista de sugestões flutuante em sobreposto, cantos 8px, itens com véu no hover e contorno interno de 2px em tinta no selecionado; artistas já tentados ficam riscados e apagados.

### Botões
- **Principal** ("Adivinhar"): fundo tinta, texto papel, Anybody 22px caixa alta, 56px de altura no palco; hover mistura 15% de amarelo na tinta.
- **Comum** (Dica, ações secundárias): transparente, contorno de 2px em tinta apagada, Libre Franklin 700, mínimo de 48px; hover leva o contorno à tinta. O botão Dica tem ícone, "Dica" em 16px e custo em 12px tinta média, e não diz o que vai revelar.
- Todos: clique encolhe a 97% em 0.08s; desabilitado a 45% de opacidade com cursor bloqueado.

### Tabela de cifras
Palpites como linhas de cifra, mais recente no topo. Grade `minmax(140px, 1.3fr)` + 5 colunas iguais, 6px de vão; cabeçalho em rótulo de 10.5px. Coluna do artista: nome em 16px negrito e "Nº palpite" em 12px apagado. O cabeçalho das colunas só aparece quando há palpites.

**Ficha de Dicas.** Bloco à parte acima dos palpites, que aparece com a primeira Dica: em formato de ingresso com canhoto: caixa impressa com contorno sólido fino (1.5px) em fio de marca-texto (os cartões de palpite têm fio cinza). O corpo traz o rótulo "Dicas" em cifra e quatro campos com o próprio rótulo (Gênero, Estado ou País, Formação, Década), separados por fio tracejado; um picote pontilhado amarelo, com meias-luas de 10px recortadas em cima e embaixo (máscara CSS), separa o canhoto de 150px, levemente tingido de amarelo, com a Inicial e "Vale 1 artista" em cifra 10px. Entra deslizando como ingresso saindo da bilheteria (0.7s) só quando a primeira Dica sai. A Popularidade não entra (a Dica não a revela) e o lugar dela é da inicial. Estados de cada campo: revelado por Dica (valor 17px negrito com traço de marca-texto; valores com mais de 10 letras em 15px; quebra permitida depois da barra), já acertado num palpite (✓ verde e valor em tinta média, para a ficha resumir tudo o que se sabe), falta revelar (? em Courier sobre um branco tracejado de formulário). A inicial revelada é um carimbo amarelo em Courier 32px inclinado -2deg, e o rótulo "Inicial" fica amarelo. No celular: grade 2×2 e o canhoto da inicial embaixo, com o picote na horizontal e as meias-luas nas laterais (sem o "Vale 1 artista"); rótulos de 11.5px e valores de 16px (14px os longos).

**Células de veredito** em formato de ingresso picotado: bordas serrilhadas de 4px em cima e embaixo (máscara CSS), sem cantos arredondados; o "errou" vira papel um tom acima do cartão, sem borda (cantos 6px, mínimo 58px de altura, Libre Franklin 700 14px): acertou (verde, ícone de check), perto (âmbar, seta para cima/baixo ou ≈ com "antes/depois"), errou (caixa com fio, ícone X). Cada célula tem `role="img"` e `aria-label` com coluna, valor e veredito.


Tabela vazia: tracejado de 2px em fio, cantos 10px, ícone e uma frase centralizados ("Toque o primeiro player e adivinhe o artista."). No celular cada palpite é um cartão em caixa impressa, sem cabeçalho de colunas.

### Espaço de anúncio
Rótulo "Publicidade" (Libre Franklin 700 11px, caixa alta, tracking 0.14em, centralizado) sobre a reserva: 300×600 no PC, 160×600 entre 1180 e 1400px, faixa de até 728×100 abaixo do tabuleiro e 336×250 no celular. A reserva visível (tracejado de 1px, cantos 4px, caixa impressa) só aparece em desenvolvimento; sem AdSense configurado o espaço não existe.

### Diálogos (como jogar, revelação, resumo, estatísticas)
`<dialog>` nativo como página da revista: caixa impressa, fio de 1px, cantos 12px, padding 22px, largura até 560px, sobre véu escuro. Topo com título Anybody 26px sobre régua de 3px e botão de fechar redondo de 38px. Revelação: capa do artista de 128px (92px no celular), nome em Anybody 46px, selo de resultado, lista de faixas com botões de play redondos. Resumo e estatísticas usam placares em caixas de cantos 6px e numerais Anybody.

### Menu e aviso
Menu da capa: lista flutuante de no mínimo 240px, cantos 10px, links de 14px com ícone em vermelho texto e véu no hover. Aviso: pílula amarela de cantos 6px, Libre Franklin 700, centralizada a 24px do pé da tela.

### Matéria (páginas estáticas)
Capa amarela com logo e botão "Jogar" (fundo tinta de capa, texto amarelo, Anybody 18px, sobe 2px no hover). Texto em coluna de 820px: h1 Anybody 56px sobre régua de 3px, linha fina em 19px tinta média, h2 Anybody 28px com quadradinho vermelho de 12px antes, parágrafos a 17px/1.65 até 68ch, tabelas com cabeçalho em rótulo sobre fio de 2px em tinta, perguntas frequentes em `details` com marcador vermelho texto. Os selos de cor das regras (`.cor`) repetem os tokens de veredito.

### Rodapé
Fio de 1px em cima, logo de 22px com o favicon de 26px, links em tinta média 600 e créditos em 13–14px tinta apagada.

### Movimento

Um único movimento da casa: `--ease: cubic-bezier(0.16, 1, 0.3, 1)` (saída exponencial). Cor e borda mudam em 0.2s; deslocamentos de hover em 0.25s; clique em 0.08s. Entradas: diálogo sobe 14px em 0.4s, menu desce 6px em 0.25s, nome do palpite entra da esquerda em 0.45s, células de veredito caem como ingresso destacado (de -14px e -7deg, passando de leve do ponto, em 0.6s) uma por vez, com 600ms entre colunas; se o palpite encerra o Desafio, o clarão e a revelação esperam a última célula, chip da inicial pulsa em 0.6s, o traço de marca-texto passa da esquerda para a direita em 0.45s quando a Dica revela, carimbo da inicial cai de -12deg e 160% em 0.7s só quando ela acaba de sair, acerto dispara um clarão amarelo radial único de 0.9s. Exceções sem a curva da casa: barra de progresso linear e o pad carregando, que respira em ease-in-out. Com `prefers-reduced-motion: reduce`, toda animação e transição é desligada.

### Acessibilidade

- Foco visível sempre: anel de 3px com 2px de afastamento, amarelo de capa no escuro, vermelho de banca no claro, tinta de capa dentro da capa, branco no play vermelho.
- Texto branco só sobre o vermelho de banca (≥ 4.5:1); sobre o papel, texto vermelho de leitura usa o Vermelho Texto.
- Veredito nunca só por cor: ícone, texto e `aria-label` em cada célula (`role="img"`).
- A inicial: badge com `role="img"` e "Começa com X"; o campo de busca tem `aria-describedby="inicial-dica"` com "Dica: começa com X" visualmente oculto (`.oculto`).
- Controles com no mínimo 48px de altura no palco (play 54–60px, campo 54px, ações 56px).
- Abas e desafios ativos marcados com `aria-current="true"`.

## Do's and Don'ts

### Do:
- **Do** marcar tudo que uma Dica revelou com o traço de marca-texto amarelo sob a palavra (oklch(80% 0.16 90) no claro), e reservar o bloco amarelo cheio para a inicial.
- **Do** pôr toda seção sob um título Anybody 900 caixa alta com largura 78–90% e régua de 3px em tinta.
- **Do** reservar o fundo vermelho de banca (oklch(54% 0.215 27)) para o que está tocando agora e para marcas pequenas de destaque, com texto branco.
- **Do** usar a curva cubic-bezier(0.16, 1, 0.3, 1) em todo movimento e desligar tudo com reduced motion.
- **Do** separar caixas por tom e fio de 1px; sombra só em diálogo, lista, menu e aviso.
- **Do** usar tracejado para o que está trancado, oculto ou vazio.
- **Do** manter o grafite como tema padrão e o papel-jornal só por escolha do jogador.

### Don't:
- **Don't** usar o verde de acerto (oklch(72% 0.15 150)) ou o âmbar de perto em qualquer coisa que a Dica revelou.
- **Don't** usar brilho (glow), neon, magenta, roxo escuro ou cartões de vidro com blur.
- **Don't** usar easing com quique (bounce, elastic, overshoot).
- **Don't** usar Courier Prime fora dos rótulos curtos em caixa alta e da inicial revelada, nem Anybody em texto corrido.
- **Don't** pôr rótulo pequeno em caixa alta acima de um título (eyebrow): rótulos servem a cabeçalhos de coluna, ao índice e ao anúncio.
- **Don't** usar cantos acima de 12px em caixas, nem sombra em caixas que não flutuam.
- **Don't** compor texto de leitura em vermelho de banca (oklch(54% 0.215 27)) sobre o papel; ele só vai em letreiro grande (SING do logo, 404). Texto vermelho comum usa o vermelho texto (oklch(72% 0.17 27) no escuro).
