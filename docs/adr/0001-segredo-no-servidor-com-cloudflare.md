# O segredo fica no servidor, com Cloudflare Functions + D1 (sem Supabase)

Todos jogam o mesmo artista no dia e o jogador **não** pode descobri-lo pelo DevTools, então a resposta, os atributos do secreto e as faixas ainda não liberadas nunca vão para o navegador: o palpite é validado no servidor, que guarda a sessão anônima de cada jogador (sem isso, um token reaproveitado permitiria tentativas infinitas). Escolhemos Cloudflare Pages Functions (TypeScript) + D1 porque o front já fica no Cloudflare Pages: um fornecedor, um deploy, mesmo domínio (sem CORS), sem cold start e grátis no volume esperado. O Python fica restrito à curadoria e às automações no GitHub Actions.

## Considered Options

- **Site estático com a resposta ofuscada** (como Spotle e Gamedle): descartado, porque não impede descobrir pelo DevTools.
- **FastAPI (Python) + Supabase Postgres**: funcionaria, mas exige hospedar um servidor (Render grátis dorme 30–50s; sem cold start custa ~US$ 5–7/mês).
- **Supabase (Postgres + Edge Functions)**: atende, mas acrescenta um segundo fornecedor e CORS sem ganho real; poucas tabelas e consultas simples não precisam de Postgres.

## Consequences

- O banco é SQLite (D1), não Postgres. Se um dia houver login, ranking ou consultas complexas, reavaliar.
