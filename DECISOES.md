# Decisões do replanejamento

> Replanejamento iniciado em 2026-11-28. A implementação anterior foi removida
> e continua acessível no histórico do git (commit `ff1b33e`).
> Termos em `GLOSSARY.md`.

## Nome

**WhoSing** (escrito assim, com o S maiúsculo, para não ser lido como "hosing"). Domínio preferido: `whosing.com.br` (alternativa: `whosing.app`); disponibilidade ainda a confirmar no registrador. Descartados: "Heardle" (já existe e é marca do Spotify) e nomes com "-le"/"song", que estão saturados.

## Conceito

Jogo diário em PT-BR. O jogador ouve um trecho de música e descobre **qual artista está tocando**, com ajuda de um **grid de pistas** que compara cada palpite com o artista secreto (inspirado no modo Enigma do Gamedle e no Spotle, mais o áudio progressivo do Heardle).

Referências estudadas: musicle.app (3 álbuns/dia, áudio da Apple), spotle.io (grid de artista, 10 tentativas, ~1.000 artistas), gamedle.wtf/guess (grid com ✓/≈/✕, seta só em ano, dica única), lessgames.com/songless (adivinha a música a partir de 0,1s que vai crescendo), **artistle.io** (o mais parecido: adivinha o artista em 8 tentativas com grid de gênero, país, idade, carreira e colaborações, com "quente/frio"; **sem áudio**, global, 2.500 artistas) e Artle da National Gallery of Art (4 obras diferentes do mesmo pintor, da menos para a mais conhecida).

**Diferencial**: o áudio (2s de 8 músicas diferentes do artista) e o foco brasileiro (modo Nacional com Estado). O grid sozinho não diferencia, porque o Artistle já o tem.

## Decidido

1. **O palpite é sempre um artista.** A música é só pista; o título aparece no fim.
2. **Pistas = grid de comparação** (não charadas em texto).
3. **Dois Modos: Nacional e Internacional**, cada um com **3 desafios por dia**, iguais para todos, independentes e jogáveis em qualquer ordem (6 no total). O jogador escolhe o Modo antes de jogar e pode jogar os dois. **Dificuldade única**: não há níveis.
   - Nacional = artistas brasileiros (pela origem, mesmo que cantem em inglês); Internacional = os demais.
   - Autocomplete e sorteio ficam restritos ao catálogo do Modo.
4. **Ciclo de sorteio por Modo**: um artista não se repete até o Modo esgotar; depois, nova ordem embaralhada.
5. **8 tentativas; cada uma libera um trecho de uma faixa diferente do artista.**
   - As 8 faixas vêm das até 20 mais ouvidas no **Deezer** (congeladas na curadoria, só as com preview no iTunes), fixas no Desafio e iguais para todos.
   - Ordem decrescente de popularidade: a 1ª tentativa toca a mais ouvida das 8. Histórico: até 2026-12-14 era a ordem inversa (a 1ª era a menos ouvida); invertida porque quem acerta, acerta reconhecendo, e começar pela menos conhecida deixava o jogo difícil demais.
   - Cada trecho tem **2s fixos**, começando **1s depois do início** do preview de 30s (pula o fade-in da Apple). Histórico: era 2s, foi reduzido para 1,5s em 2026-12-04 (no teste interno, quem conhece muita música acertava fácil demais) e voltou para 2s em 2026-12-07 por feedback dos primeiros jogadores, que achavam 1,5s curto demais para reconhecer.
   - Todos os trechos já liberados podem ser reouvidos à vontade.
   - Na revelação, as 8 faixas ficam liberadas inteiras (30s).
   - Artista sem 8 faixas com preview não é sorteável.
6. **A cada erro, áudio e grid avançam juntos.** O botão **Dica** (no lugar do antigo Pular, desde 2026-12-14) consome a tentativa, libera a próxima faixa e revela uma coluna do secreto que o jogador ainda não tem verde (Gênero, Origem, Formação ou Década), numa ordem sorteada por Desafio, igual para todos; depois das colunas, a inicial do nome. A Popularidade não entra: só existe em comparação com um palpite. Não vale na última tentativa; sem nada a revelar, vira **Pular**. As colunas reveladas aparecem numa linha de Dicas no topo do grid; a inicial, acima da busca. Não aparece no compartilhar. O botão mostra o custo ("Dica · −1 tentativa"), mas não o que vai revelar; a mensagem diz o que saiu ("Dica: Década anos 90"). Na última tentativa, o lugar da Dica é do botão **Desistir** (2026-12-29): pede um segundo toque ("Confirmar?") e encerra o Desafio como derrota, sem registro próprio nem marca no compartilhar; o aviso visível diz "Última tentativa: dê um palpite ou desista." Antes da última, não existe Desistir: a Dica já passa a vez. A inicial pula The, Os, As, O, A, MC e DJ ("MC Kevinho" → K). Quem já jogava vê o Como jogar de novo uma vez (versão das regras no navegador).
7. **Grid enxuto com 5 colunas**: o grid é apoio; o áudio é o protagonista. Desde 2026-12-14, nesta ordem:

   | Coluna | 🟢 | 🟡 | Seta |
   | :- | :- | :- | :- |
   | Gênero (um principal, lista fechada por Modo) | igual | — | — |
   | **Nacional:** Estado | mesmo estado | mesma região | — |
   | **Internacional:** País | mesmo país | mesmo continente | — |
   | Formação (solo / dupla / banda) | igual | — | — |
   | Década (da Estreia) | mesma década | década vizinha | ↑↓ |
   | Popularidade (fãs no Deezer) | só o próprio secreto | até 1,5× de diferença | ↑ "Mais popular" / ↓ "Menos popular" (o secreto em relação ao palpite) |

   **Por que mudou (2026-12-14)**: nos números reais, 64% de acerto no Nacional e 29% no Internacional, e quem acertava acertava cedo (~3 tentativas): o jogo era de reconhecimento, e as pistas quase não levavam ninguém ao artista. Ninguém sabe o ano exato de estreia (virou Década), "quente/morno/frio" numa rede de relacionados era abstrato (saiu) e todo mundo tem noção de quem é mais famoso (entrou Popularidade, antes descartada). Escolher gênero no lugar do Modo foi descartado: os gêneros pequenos repetiriam artista em poucos dias e dividiriam o desafio comum.

   **Parecidos** (removido em 2026-12-14) media quantos passos separam o palpite do secreto na **Rede de semelhança**: ligações de "artistas relacionados" do Deezer (até 20 por artista), restritas ao catálogo do Modo, nos dois sentidos, congeladas e revisadas na curadoria. 🔥 Quente = 1 passo · 🌡️ Morno = 2 passos · ❄️ Frio = 3 ou mais (ou sem ligação). Usa cores e ícones de temperatura, distintos do verde/amarelo/cinza, porque indica proximidade e não acerto.

   **Gênero** (adicionado em 2026-12-04, revertendo o descarte anterior): com o catálogo passando de 250 artistas por Modo e o Trecho curto, quem não reconhece o som precisa de uma pista de estilo. Um gênero principal por artista, de uma lista fechada por Modo (`app/shared/generos.json`). Nacional: Sertanejo, Pagode/Samba, MPB, Rock, Pop, Funk, Rap, Forró/Piseiro, Axé, Reggae. Internacional: Pop, Rock, Metal, Hip-hop, R&B/Soul, Eletrônica, Latina, Indie/Alternativo, Country, K-pop. **Só verde ou cinza**: gêneros vizinhos não contam como próximos. Sugerido pela curadoria a partir dos gêneros dos álbuns no Deezer (o "Pop" do Deezer pesa menos, porque é o padrão deles) e sempre revisado.

   Descartadas: Popularidade, Discografia (difícil de curar), Integrantes (ambígua) e Status (quase sempre igual). O grid foi enxugado depois de comparar com o Artistle, que já tem grid com "quente/frio" sem áudio.
8. **Nome é o rótulo da linha**, não uma coluna de pista. O resumo compartilhável mostra 4 quadrados por linha.
9. **Artista palpitável ≠ Artista sorteável.** O autocomplete aceita qualquer artista com as colunas preenchidas; só os que também têm 8 faixas com preview podem ser o secreto.
10. **Cada nome de artista é um artista independente.** Carreira solo e grupo anterior são artistas distintos, cada um com sua Estreia, Origem e Formação (Rita Lee ≠ Os Mutantes; Michael Jackson ≠ Jackson 5).
11. **Estatísticas locais por Modo**, só no navegador e sem login:
    - **Sequência atual / maior sequência**: dias seguidos com **Dia perfeito** (os 3 desafios do Modo acertados). Errar um, deixar um sem jogar ou pular o dia zera.
    - **Jogos, % de vitórias e distribuição de acertos**: contam todos os desafios terminados (vitória ou derrota), mesmo em dias incompletos; partida abandonada pela metade não entra.
12. **Resumo compartilhável**: por Modo, placar dos 3 desafios (uma linha cada) mais o link, sem revelar artistas. Só pode ser compartilhado no fim do dia do Modo (card Resumo do dia); não há compartilhamento de um desafio isolado.
13. **Catálogo mínimo para lançar, por Modo**: 90 sorteáveis (1 mês sem repetir, com 3 por dia) e 250 palpitáveis.
14. **Origem (Estado/País)**: banda ou dupla usa onde se formou; artista solo usa onde nasceu. Fixo na curadoria.
15. **Faixas do desafio sem convidados nem repetições**: ficam fora faixas com feat./"with", ao vivo, remixes e versões repetidas da mesma música; entra a próxima do top 20.
16. **Virada do dia** à meia-noite de `America/Sao_Paulo`, a mesma para os dois Modos.

## Tecnologia

| Parte | Tecnologia |
| :-- | :-- |
| Front | React + TypeScript + Vite |
| Hospedagem do front | Cloudflare Pages |
| Lógica do jogo (servidor) | Cloudflare Pages Functions, em TypeScript |
| Banco | Cloudflare D1 (desafios, catálogo, sessões) |
| Curadoria, geração de desafios e verificação diária das faixas | Python, no GitHub Actions, publicando no D1 |

- **O jogador não pode descobrir o artista pelo DevTools**: resposta, atributos do secreto e faixas não liberadas ficam só no servidor ([ADR 0001](docs/adr/0001-segredo-no-servidor-com-cloudflare.md)).
- **Partida em sessão anônima no servidor** (ID em cookie) com limite de requisições por IP; o navegador guarda só uma cópia para exibir e as estatísticas locais.
- **Áudio direto da Apple**, liberando só a URL das faixas já desbloqueadas ([ADR 0002](docs/adr/0002-audio-direto-da-apple-faixa-a-faixa.md)).

## Implementação

- **Repositório**: um único projeto Cloudflare Pages em `app/` (`src/` React, `functions/api/` servidor, `shared/` regras e tipos usados pelos dois lados, `migrations/` schema do D1); `curadoria/` em Python; `catalogo/` com os dados revisados; `docs/adr/`. As regras do jogo ficam escritas uma vez só, em `shared/`, e quem as executa é o servidor.
- **Catálogo revisado**: um YAML por artista, separado por Modo (`catalogo/nacional/legiao-urbana.yaml`), com atributos (estreia, origem, formação), parecidos (sugeridos pelo Deezer e revisados) e faixas (vazio = só palpitável).
- **Parecidos pré-calculado** (até 2026-12-14): a curadoria calculava as distâncias entre os artistas e gravava no D1 (111 mil linhas, que estouraram o limite diário de escrita do D1 num `publicar`). Saiu junto com a coluna; os `parecidos` continuam nos YAML porque o `candidatos` usa.
- **Desafios sorteados com 30 dias de antecedência** pelo GitHub Actions, gravados no D1 (nunca lido pelo navegador). Verificação diária dos previews dos próximos 7 dias: se um falhar, troca pela próxima faixa válida do top 20 e avisa (issue no GitHub).

- **API** (mesmo domínio do site):
  - lista de artistas do Modo (nome + ID) como arquivo estático gerado do `catalogo/` a cada deploy;
  - `GET /api/dia?modo=` → estado dos 3 desafios do jogador (linhas, tentativas, URLs das faixas liberadas e, se terminou, a revelação);
  - `POST /api/palpite` com `{modo, desafio, artista}` ou `{modo, desafio, dica: true}` ou, só na última tentativa, `{modo, desafio, desistir: true}` → nova linha, próxima faixa e, se terminou, a revelação.
- **Sessão**: ID aleatório em cookie `HttpOnly`/`Secure`/`SameSite`; no D1, cada partida guarda (sessão, data, modo, desafio, palpites, status). O limite de 8 tentativas fica no código; o limite por IP é uma regra de rate limiting do Cloudflare.
- **Virada do dia com partida aberta**: a partida continua até terminar, presa ao dia em que começou; ao recarregar a página, o jogo passa para o dia novo.
- **"X% acertaram hoje"** e média de tentativas do desafio aparecem na revelação. A média conta só quem acertou; com menos de 5 partidas terminadas, o card diz "Você está entre os primeiros a jogar este desafio hoje" em vez da porcentagem (100% com 1 jogador engana).
- **Retenção**: partidas com mais de 90 dias são apagadas por uma rotina mensal; fica só um resumo agregado por desafio (jogaram, acertaram, média). O resumo é somado no momento em que cada partida termina (tabela `resumos`), então não depende das partidas guardadas. Como o Cloudflare Pages não roda tarefas agendadas, a limpeza é o comando `limpar` da curadoria, agendado no GitHub Actions (fase 8).

- **Curadoria em Python**: `buscar` (monta o YAML inicial: MusicBrainz → estreia, origem, formação; Deezer → top 20 e parecidos; iTunes → faixas com preview, sem feat./ao vivo/remix) → revisão humana e commit → `validar` (também no CI) → `publicar` (catálogo e distâncias para o D1). Lista inicial: ranking de artistas do Deezer no Brasil (Nacional) e artistas da playlist Top Mundial do Deezer, sem os brasileiros (Internacional), ajustada à mão (os rankings por gênero do Deezer vêm localizados no Brasil).
- **Catálogo e D1 sempre de acordo**: o `sortear` só usa artistas já publicados no D1 (avisa os que ficaram de fora) e o `publicar` recusa tirar do D1 um artista com Desafio de hoje em diante (`--forcar` para passar por cima). O servidor busca Desafios com JOIN em `artistas`, então um Desafio órfão sumiria do jogo sem erro.
- **Jogadas simultâneas**: a partida é gravada com concorrência otimista (só grava se as tentativas no banco ainda são as que o servidor leu); a jogada que perde a corrida recebe 409 `jogada-simultanea` e não soma no Resumo.
- **Busca maior que o sorteio** (2026-12-08): ~550 artistas só palpitáveis por Modo, sem faixas, entram na busca e na Rede de semelhança mas nunca são sorteados. Feedback de jogador: o Skillet não estava na busca, e é justamente com os parecidos da resposta que o jogador se confunde. Os nomes vêm de `candidatos` (os relacionados do Deezer que mais se repetem entre os artistas já catalogados) e são coletados com `buscar --so-palpite`.
- **Endereços e páginas do site** (2026-12-09, preparação para o AdSense): o jogo fica em `/nacional` e `/internacional` (o `/` abre o último Modo jogado); Estatísticas e Como jogar ganham endereço (`/nacional/estatisticas`) e o "voltar" do navegador fecha qualquer card. As páginas de texto (como jogar, sobre, perguntas frequentes, privacidade, termos, contato) são HTML estático em `app/paginas/`, sem React, para o Google ler o texto direto; o build gera rodapé, metatags e `sitemap.xml`. Privacidade, termos e contato só entram no build quando `app/site.json` tem o e-mail; o botão de feedback, quando tem o link do formulário. Endereço desconhecido cai no `404.html`; as rotas do jogo ficam listadas em `public/_redirects`.
- **Grade acumulativa descartada** (avaliada em 2026-12-07 e de novo em 2026-12-21): uma linha que juntaria o melhor resultado de cada coluna entre os palpites ("Retrato", "O que você já sabe"). Descartada duas vezes pelo dono do jogo; a linha de Dicas no topo do grid mostra só o que veio de Dica. Não reabrir sem um motivo novo.
- **Publicar completo, com trava** (2026-12-21): o `publicar` apaga e reinsere todos os artistas (~3 mil linhas gravadas). Um publicar incremental foi avaliado e descartado: o que estourava o limite diário do D1 (100 mil linhas) era a tabela de distâncias, que saiu com o Parecidos. No lugar, uma trava recusa gravar mais de 20 mil linhas, com `--sem-limite` para quando for de propósito.
- **Listas do autocomplete versionadas**: o `publicar` gera `app/public/artistas/{modo}.json` (id e nome) e esses arquivos vão no commit, porque o build do Pages não roda Python. Sem eles, o site em produção abria em tela preta.
- **Deezer no lugar do Last.fm** (decidido em 2026-12-03): a API do Last.fm passou a exigir assinatura do Last.fm Pro para criar e usar chaves; a API pública do Deezer é gratuita, não exige chave e reflete melhor o público brasileiro. Custo aceito: no máximo 20 relacionados por artista (Rede de semelhança mais esparsa). O áudio continua sendo o preview da Apple (as URLs de preview do Deezer expiram).
- **Testes e deploy**: Vitest para `shared/` e Functions (D1 local via `wrangler`), pytest para a curadoria; CI no GitHub Actions (testes, tipos, `validar`); deploy automático pela integração do Cloudflare Pages com o GitHub, com URL de pré-visualização por branch.

## Visual

Direção visual ("noite de show") decidida e registrada em [`front.md`](front.md).

## Em aberto

- Fora da v1, por enquanto: histórico de dias anteriores e inicial do nome como dica tardia.
- Fora de escopo, para manter o jogo simples: desafiar um amigo.
