# Front — direção visual

> Decidido em 2026-12-02. Registra a direção para a implementação; não é código pronto.
> Regras do jogo em `DECISOES.md`; termos em `GLOSSARY.md`.
>
> **Referência visual fechada**: o site segue exatamente o estilo do protótipo em `prototipo/whosing.prototipo.html`, na branch `prototipo/jogo-diario` (cores, tokens CSS, tipografia, ícones, layout, estados e animações). Onde este documento e o protótipo divergirem, vale o protótipo. Ajustes de estilo daqui em diante são feitos direto no site, rodando localmente; o protótipo não é mais editado.

## Conceito

**Noite de show**: fundo escuro e profundo, luz de palco (gradientes de holofote, brilho neon suave) e uma cor de destaque vibrante. O áudio é o protagonista; o resto da tela "acende" em volta dele.

- **Dois temas** (decidido em 2026-12-09): o escuro "noite de show" é a referência; o claro "palco de dia" usa o mesmo magenta sobre superfícies claras. Segue o tema do sistema; o botão no topo troca e grava a escolha. Cores em tokens no `app/src/styles/base.css`, compartilhado com as páginas estáticas.
- **Site, não app**: pensado primeiro para o computador e adaptado ao navegador do celular. Sem PWA nem app de loja por enquanto (app fica para o futuro).

## Cores

| Papel | Cor | Uso |
| :-- | :-- | :-- |
| Destaque | magenta neon, ~`oklch(65% 0.25 350)` | botões principais, pad tocando, Modo/Desafio ativo, luz de palco, logo |
| Secundária | violeta, ~`oklch(55% 0.22 300)` | só nos gradientes de luz de palco |
| Fundo e superfícies | escuros, levemente arroxeados | ver "Profundidade" |
| Pistas | 🟢 verde · 🟡 amarelo · ⬛ cinza | exato · próximo · incorreto |

- **Mesma cor de destaque nos dois Modos**; o Modo se identifica pelo nome e pelo ícone.
- O destaque nunca é verde, amarelo, vermelho, laranja ou azul, para não se confundir com uma Pista.
- Contraste mínimo AA (4,5:1 texto, 3:1 elementos gráficos).

## Tipografia

- **Bebas Neue** (só maiúsculas): logo, rótulos (TRECHOS, ESTREIA…), números dos pads e placares, nome do artista na revelação.
- **Inter**: todo o resto, inclusive nomes de artistas no grid, no campo de palpite e no autocomplete.
- As duas hospedadas no próprio site, só com os subconjuntos latinos (acentos do português garantidos).

## Ícones

- **Phosphor**, importando só os ícones usados.
- **Ícone ao lado de texto tem a mesma espessura do texto**: o peso do Phosphor acompanha o peso da fonte (texto normal → `regular`, texto em negrito → `bold`).
- Pistas: `Check` (exato), `ApproximateEquals` (próximo), `X` (incorreto), `ArrowUp`/`ArrowDown` (Década e Popularidade), `Lightbulb` (Dica).
- Cabeçalho: `Question` (Como jogar), `ChartBar` (Estatísticas).
- Pad com erro: `SpeakerSlash`.
- **Toda Pista mostra cor + ícone + valor** (ex.: "↓ 1984"), nunca só cor.
- O Resumo compartilhável continua em emoji (🟩🟨⬛🔥), porque é texto colado no WhatsApp.

## Regras de acabamento (valem em todo lugar)

1. **Profundidade pelas superfícies**: quanto mais à frente, mais clara a superfície (fundo → card → elemento dentro do card → card de revelação). Sombra só reforça.
2. **Raios aninhados**: raio de dentro = raio de fora − espaçamento interno (card de 20px com 8px de padding → elemento interno de 12px). Vale para pads no palco, células do grid, botões dentro de cards etc.
3. **No celular, alturas em `dvh`**, nunca `vh`.
4. **Movimento respeita `prefers-reduced-motion`**: com ele ligado, todas as animações abaixo são desligadas.

## Layout

**Computador: duas colunas** (esboço aprovado em 2026-12-02).

```
┌──────────────────────────────────────────────────────────────┐
│ WHOSING                                                 ? 📊 │
│    ╭──────────╮                                              │
│    │ Nacional │  Internacional                               │
├────┘          └──────────────────────────────────────────────┤
│                          [Desafio 1] [Desafio 2] [Desafio 3] │
├───────────────────────┬──────────────────────────────────────┤
│ TRECHOS        4 DE 8 │ PALPITES                             │
│ [1] [2] [3] [4]       │ Artista ESTREIA ESTADO FORM. GÊN. PAR│
│ [5] [6] [7] [8]       │ Titãs    ↓1984   ✕SP    ✓Banda  Morno│
│ [Digite um artista…]  │ Capital  ✓1986   ✓DF    ✓Banda  Quente│
│ [   Chutar   ] [Pular]│                                      │
│                       │                                      │
└───────────────────────┴──────────────────────────────────────┘
```

- **Palco** (esquerda, fixo ao rolar): 8 pads em 4×2, campo de palpite, Chutar e Pular. Sem texto de tentativas restantes nem de Modo/dia: o contador "N de 8" no topo dos pads já mostra o progresso.
- **Grid** (direita): só acumula os palpites, **sem linhas vazias**. As Dicas ficam numa linha própria no topo (colunas não reveladas com "?"); Pular não gera linha. A inicial revelada aparece acima da busca.

**Celular**: uma coluna, palco em cima e grid embaixo. Cada palpite vira um bloco: nome do artista numa linha e as 5 Pistas lado a lado logo abaixo (fonte menor e quebra de linha em nomes longos, como "Pagode/Samba").

## Componentes

- **Cabeçalho**: logo à esquerda; ícones Como jogar e Estatísticas à direita.
- **Modos como abas de navegador**: Nacional e Internacional ficam numa camada acima do jogo, com cantos arredondados só em cima (não são pílulas). A aba ativa tem a mesma cor do **painel do Modo** logo abaixo e se funde a ele, com cantos curvados para fora, como no Chrome; a inativa fica apagada sobre o fundo.
- **Painel do Modo**: contém os botões Desafio 1-2-3 (pílulas, alinhados à direita no topo do painel) e o jogo (palco + grid), porque tudo isso pertence ao Modo escolhido. Por estar à frente do fundo, as superfícies dentro dele sobem um degrau de claridade.
- **Logo**: só texto, "WHO" branco + "SING" magenta com brilho neon. Símbolo gráfico fica para depois (junto com o favicon).
- **Pads (os 8 Trechos)**: bloqueado = apagado; liberado = magenta translúcido, clicável para reouvir; tocando = magenta cheio com brilho e pulso. Carregando = pulso suave. Preview falhou = `SpeakerSlash` + "Áudio indisponível, use as pistas", sem gastar a tentativa à toa.
- **Autocomplete**: lista abaixo do campo, até 6 resultados; ignora acentos e maiúsculas; setas + Enter; artistas já chutados aparecem riscados e desabilitados.
- **Card de revelação** (abre sobre a tela no fim do desafio):
  1. "Acertou em 4/8!" ou "Não foi dessa vez";
  2. capa e nome do artista em Bebas Neue grande;
  3. as 8 faixas com título e play de 30s (lista rolável dentro do card);
  4. "X% acertaram hoje" e média de tentativas;
  5. botão **Próximo desafio** (sem Compartilhar).
  - A luz de palco do fundo muda do magenta para a **cor dominante da capa** (calculada na curadoria e guardada no catálogo).
  - Fecha com X ou Esc; um botão **Ver revelação**, no lugar do campo de palpite, reabre.
- **Próximo desafio** leva ao próximo desafio não terminado do Modo. Com os 3 terminados, vira **Ver resumo do dia**.
- **Card Resumo do dia**: placar dos 3 desafios, estatísticas do Modo (sequência, % de vitórias, distribuição), **Compartilhar** (único lugar onde ele aparece) e "Jogar o Internacional"/"Jogar o Nacional" se o outro Modo ainda não foi jogado.
- **Como jogar**: abre sozinho só na primeira visita (3 passos curtos com ícones); depois, pelo ícone `?`.

## Movimento (nível médio)

- Pad tocando pulsa com animação simulada (sem analisar o áudio real, que viria da Apple com bloqueio de CORS).
- Células do grid "viram" uma a uma ao aparecer.
- Luz de palco suave se move no fundo enquanto o som toca.
- Na vitória, um "estouro" de luz.
- **Ao passar o mouse**, leve expansão com efeito de mola: pads liberados crescem e ganham brilho magenta, botões de Desafio e demais botões crescem um pouco, e abas de Modo reagem de forma discreta, sem mola nem movimento: a inativa só clareia o fundo e o texto em uma transição suave (a ativa não muda, para não descolar do painel). Ao clicar, encolhem rapidamente. Só em dispositivos com mouse (`@media (hover: hover)`).

## CSS

- CSS puro moderno: variáveis CSS (custom properties) para cores, espaços e raios; CSS Modules por componente; aninhamento nativo, `oklch()`, `color-mix()`, `clamp()`, container queries.
- Sem Tailwind e sem biblioteca de componentes.
