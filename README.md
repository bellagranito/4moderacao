# Moderação de Conteúdo e Denúncias em Redes Sociais

trabalho de Desenvolvimento de Projeto Web 2 (projeto 15). Usuários denunciam postagens; todas as denúncias da mesma postagem viram **um único caso**; o caso entra numa fila ordenada por um **score de urgência** e passa por uma **máquina de estados** até ser julgado. O julgamento procedente remove a postagem e aplica advertência ou banimento, e o supervisor pode reverter.

- Backend: NestJS (TypeScript) + PostgreSQL. As regras ficam em `domain`, e o módulo principal (`modules/moderacao`) segue CQRS, com Commands e Queries separados (ver [Quinto trabalho](#quinto-trabalho-cqrs))
- Tela: Next.js (App Router) na pasta `web/`, com tratamento de erros e monitoramento no GlitchTip (ver [Quarto trabalho](#quarto-trabalho-tratamento-de-erros-e-glitchtip))

## Como subir o ambiente

Requisitos: Node 20+ e Docker (ou um PostgreSQL 14+ próprio).

Com Docker (o `schema.sql` e o `seed.sql` rodam sozinhos na primeira subida):

```
docker compose up -d
npm install
npm run start:dev
```

Sem Docker, com um PostgreSQL local: crie o banco `moderacao` e ajuste `DATABASE_URL` (veja `.env.example`; o padrão é `postgres://postgres:postgres@localhost:5432/moderacao`). Depois:

```
npm install
npm run db:reset
npm run start:dev
```

A API sobe em `http://localhost:3000`. A tela fica na pasta `web/` e roda em `http://localhost:3001` (passo a passo no [Quarto trabalho](#quarto-trabalho-tratamento-de-erros-e-glitchtip)). No topo da tela escolha o usuário (não há senha: o login é simulado pelo header `x-usuario-id`).

`npm run db:reset` recria as tabelas e os dados de exemplo a qualquer momento.

### Usuários do seed

| ids | perfil | exemplos |
| --- | --- | --- |
| 1 a 8 | usuario | Ana, Bruno, Carla... (autores e denunciantes) |
| 9 e 10 | moderador | Helena, Igor |
| 11 | supervisor | Sofia |
| 12 | sistema | usado pelo escalonamento automático |

### Teste de concorrência

Com a API rodando e o banco recém-resetado:

```
npm run db:reset
npm run teste:concorrencia
```

O script exercita: seis denúncias simultâneas na mesma postagem (um caso só), dois moderadores assumindo o mesmo caso ao mesmo tempo, guardas, permissões, reversão, SLA vencido, limite de casos por moderador com cliques simultâneos e imutabilidade do histórico.

## Máquina de estados

O estado do caso **só muda por ações**: não existe rota `PUT`/`PATCH` para o estado. Cada ação tem a sua rota e o seu Command (`POST /casos/:id/assumir`, `/escalonar`, `/julgar-procedente`, `/julgar-improcedente` e `/reverter`), e o banco ainda tem um `CHECK` com os seis estados válidos.

```mermaid
stateDiagram-v2
    [*] --> RECEBIDA: 1ª denúncia da postagem
    RECEBIDA --> EM_ANALISE: assumir
    RECEBIDA --> ESCALONADA: escalonar (sistema, SLA vencido)
    EM_ANALISE --> ESCALONADA: escalonar
    EM_ANALISE --> PROCEDENTE: julgar-procedente
    EM_ANALISE --> IMPROCEDENTE: julgar-improcedente
    ESCALONADA --> PROCEDENTE: julgar-procedente (supervisor)
    ESCALONADA --> IMPROCEDENTE: julgar-improcedente (supervisor)
    PROCEDENTE --> REVERTIDA: reverter (supervisor, até 7 dias)
    IMPROCEDENTE --> [*]
    REVERTIDA --> [*]
```

### Matriz de permissões (RBAC por estado)

| Ação | De | Para | Quem pode |
| --- | --- | --- | --- |
| `assumir` | RECEBIDA | EM_ANALISE | moderador, supervisor |
| `escalonar` | RECEBIDA | ESCALONADA | sistema |
| `escalonar` | EM_ANALISE | ESCALONADA | moderador, supervisor, sistema |
| `julgar-procedente` | EM_ANALISE | PROCEDENTE | moderador, supervisor |
| `julgar-procedente` | ESCALONADA | PROCEDENTE | supervisor |
| `julgar-improcedente` | EM_ANALISE | IMPROCEDENTE | moderador, supervisor |
| `julgar-improcedente` | ESCALONADA | IMPROCEDENTE | supervisor |
| `reverter` | PROCEDENTE | REVERTIDA | supervisor |

### Guardas de transição

| Ação | Guardas |
| --- | --- |
| `assumir` | ninguém assume caso da própria postagem; máximo de 3 casos em análise por moderador |
| `escalonar` | justificativa com 10+ caracteres; moderador só escalona caso que assumiu; o sistema só escalona com o SLA vencido |
| `julgar-*` | justificativa com 10+ caracteres; moderador só julga caso que assumiu; procedente exige punição, e banimento é só do supervisor |
| `reverter` | justificativa com 10+ caracteres; só até 7 dias depois do julgamento |

Erros de permissão de perfil viram **403**, estado errado ou regra de negócio viram **422**, dados malformados **400**, usuário não informado **401** e recurso inexistente **404**.

## Regras de negócio

- **Agrupamento de denúncias:** o índice único parcial `uq_caso_aberto_por_postagem` só permite um caso aberto por postagem. O `INSERT ... ON CONFLICT DO NOTHING` faz com que, mesmo com denúncias simultâneas, apenas uma crie o caso e as outras entrem nele. Cada pessoa denuncia uma postagem só uma vez por caso.
- **Score de urgência:** soma de regras independentes (`domain/urgencia.ts`): 2 pontos por denúncia com teto de 10 denúncias, gravidade do pior motivo (SPAM 1, FALSA_INFO 2, CONTEUDO_IMPROPRIO 4, ASSEDIO e DISCURSO_ODIO 6) e reincidência do autor (3 pontos por punição ativa, máximo 9). O teto de volume evita que denúncias em massa criem gargalos na fila: elas sobem o caso na fila, mas não o deixam acima de tudo para sempre. A fila é ordenada por score e, em empate, pelo caso mais antigo.
- **SLA com escalonamento:** o score define o prazo (`domain/sla.ts`): 15+ pontos = ALTA, 2h; 7+ = MEDIA, 8h; abaixo = BAIXA, 24h. Quando novas denúncias aumentam o score o prazo só encurta. O `SlaService` roda a cada minuto (`SLA_INTERVALO_MS`) e escalona casos vencidos usando o usuário `sistema`; supervisor e sistema também podem forçar a verificação em `POST /sla/executar`.
- **Limites por pessoa:** no máximo 10 denúncias por hora por usuário e 3 casos em análise por moderador.
- **Rollback (cancelamento parcial):** `reverter` desfaz o julgamento procedente: revoga a punição, devolve a postagem e recalcula se o autor continua banido (só se tiver outro banimento ativo).

## Concorrência

| Disputa | Solução |
| --- | --- |
| Dois moderadores assumem o mesmo caso | `SELECT ... FOR UPDATE` na linha do caso, dentro da transação (lock pessimista). O segundo espera, lê o caso já `EM_ANALISE` e recebe `TRANSICAO_INVALIDA` (422) |
| Várias denúncias na mesma postagem ao mesmo tempo | índice único parcial + `ON CONFLICT DO NOTHING`; o score é recalculado com o caso travado |
| Mesmo usuário passa dos limites com várias requisições | `pg_advisory_xact_lock` pelo id do usuário, que vale até o fim da transação |

## Auditoria e transações ACID

Toda mudança de estado grava uma linha em `historico_estados` (`id_registro`, `estado_anterior`, `novo_estado`, `autor_id`, `justificativa`, `timestamp`) **na mesma transação** que altera o caso e aplica os efeitos (punição, remoção da postagem). Se qualquer passo falha, o `ROLLBACK` desfaz tudo. A tabela é só de inserção: um trigger do banco bloqueia `UPDATE`, `DELETE` e `TRUNCATE`.

## Modelo de dados (DER)

```mermaid
erDiagram
    USUARIOS ||--o{ POSTAGENS : "escreve"
    USUARIOS ||--o{ DENUNCIAS : "faz"
    USUARIOS ||--o{ PUNICOES : "recebe"
    USUARIOS ||--o{ CASOS_MODERACAO : "analisa (moderador)"
    USUARIOS ||--o{ HISTORICO_ESTADOS : "autor da mudança"
    POSTAGENS ||--o{ CASOS_MODERACAO : "é alvo de"
    CASOS_MODERACAO ||--|{ DENUNCIAS : "agrupa"
    CASOS_MODERACAO ||--o{ PUNICOES : "origina"
    CASOS_MODERACAO ||--|{ HISTORICO_ESTADOS : "registra"

    USUARIOS {
        int id PK
        varchar nome
        varchar perfil "usuario, moderador, supervisor, sistema"
        boolean banido
    }
    POSTAGENS {
        int id PK
        int autor_id FK
        text conteudo
        boolean removida
        timestamptz criada_em
    }
    CASOS_MODERACAO {
        int id PK
        int postagem_id FK
        varchar estado "CHECK nos 6 estados"
        int score
        timestamptz prazo_sla
        int moderador_id FK
        timestamptz criado_em
        timestamptz julgado_em
    }
    DENUNCIAS {
        int id PK
        int caso_id FK
        int denunciante_id FK
        varchar motivo
        text descricao
        timestamptz criada_em
    }
    PUNICOES {
        int id PK
        int caso_id FK
        int usuario_id FK
        varchar tipo "advertencia, banimento"
        boolean ativa
        timestamptz criada_em
        timestamptz revogada_em
    }
    HISTORICO_ESTADOS {
        int id PK
        int id_registro FK
        varchar estado_anterior
        varchar novo_estado
        int autor_id FK
        text justificativa
        timestamptz timestamp
    }
```

Restrições principais: `UNIQUE (caso_id, denunciante_id)` em denúncias, `CHECK` de estado e motivo, `CHECK (estado <> 'EM_ANALISE' OR moderador_id IS NOT NULL)` em casos, índice único parcial de caso aberto por postagem e trigger de imutabilidade no histórico. O modelo está na 3ª forma normal: o autor da postagem vem de `postagens`, e o estado atual do caso fica em `casos_moderacao` enquanto o passado fica só no histórico.

## Princípios SOLID

- **SRP:** cada transição cuida das próprias guardas e efeitos (`domain/transicoes/`); cada handler cuida de uma única intenção; o `executarTransicao` cuida só do motor (travar, validar, aplicar, gravar histórico) e da transação; o `RepositorioEscrita` cuida só do SQL de escrita, e as queries têm o próprio SQL de leitura.
- **OCP:** uma ação nova é uma classe nova em `domain/transicoes/`, uma linha em `transicoes/index.ts` e um Command com o seu handler, sem mexer no motor nem nos outros handlers. O mesmo vale para o score: uma `RegraUrgencia` nova entra na lista da `calculadoraPadrao`.
- **LSP:** toda transição estende `Transicao` e é usada pelo motor exatamente do mesmo jeito (`validar` e `aplicar`); as guardas lançam `ErroDominio` em vez de devolver booleanos, então nenhuma subclasse muda o contrato da base.

O domínio depende só da interface `PortasTransicao` (`domain/portas.ts`), que o `RepositorioEscrita` implementa; por isso as regras não conhecem o PostgreSQL.

## Estrutura

```
src/
  domain/              tipos, erros, urgência, SLA, portas e transicoes/
  modules/moderacao/   módulo principal em CQRS: commands/, queries/, dtos/ e controllers/
  infrastructure/      banco (pool e transação), repositório de escrita, schema.sql, seed.sql
  common/              AuthGuard e FiltroDeErros
scripts/               db-reset.js e teste-concorrencia.js
web/                tela em Next.js (App Router) com error.tsx, global-error.tsx e Sentry
infra/              docker-compose.yml do GlitchTip
docs/               prints das evidências do quarto trabalho
```

## Endpoints

| Método | Rota | Tipo | Devolve | Quem |
| --- | --- | --- | --- | --- |
| GET | `/usuarios` | Query | `UsuarioReadDto[]` | público (usado pela tela de login) |
| GET | `/postagens` | Query | `PostagemReadDto[]` | qualquer usuário logado |
| GET | `/casos?estado=` | Query | `CasoResumoReadDto[]` | moderador, supervisor, sistema |
| GET | `/casos/:id` | Query | `CasoDetalheReadDto` | moderador, supervisor, sistema |
| POST | `/denuncias` | Command | `{ id }` do caso | qualquer usuário, menos o `sistema` |
| POST | `/casos/:id/assumir` | Command | `{ id }` | moderador, supervisor |
| POST | `/casos/:id/escalonar` | Command | `{ id }` | conforme a matriz de permissões |
| POST | `/casos/:id/julgar-procedente` | Command | `{ id }` | conforme a matriz de permissões |
| POST | `/casos/:id/julgar-improcedente` | Command | `{ id }` | conforme a matriz de permissões |
| POST | `/casos/:id/reverter` | Command | `{ id }` | supervisor |
| POST | `/sla/executar` | Command | `{ ids }` dos casos escalonados | supervisor, sistema |

Todas, exceto `/usuarios`, exigem o header `x-usuario-id`.

## Quarto trabalho: tratamento de erros e GlitchTip

A tela foi refeita em Next.js (App Router) na pasta `web/`, com as mesmas funções da tela antiga (escolher usuário, denunciar postagens, fila de casos com filtro e SLA, detalhe do caso e ações). Ela chama a mesma API do Nest. Os erros são tratados em duas camadas (`error.tsx` e `global-error.tsx`) e enviados para o GlitchTip, que roda no Docker.

### Portas

| Serviço | Porta |
| --- | --- |
| API NestJS | 3000 |
| Tela Next.js | 3001 |
| GlitchTip | 8000 |
| PostgreSQL do sistema | 5432 |

O PostgreSQL e o Redis do GlitchTip não abrem porta no computador, ficam só na rede interna do Docker. Por isso não dão conflito com o banco do sistema na 5432.

### 1. Subir o GlitchTip (terminal do WSL)

```
cd infra
docker compose up -d
docker compose run --rm web ./bin/run-migrate.sh
docker compose ps
```

Abrir `http://localhost:8000`, criar a conta (Register), criar uma organização e um projeto com a plataforma **JavaScript / Next.js** e copiar a **DSN** do projeto.

### 2. Subir o banco e a API

Na raiz do projeto, como no terceiro trabalho:

```
docker compose up -d
npm install
npm run start:dev
```

### 3. Rodar a tela Next.js

Em outro terminal:

```
cd web
npm install
cp .env.example .env.local
```

Colar a DSN no `.env.local`:

```
API_URL=http://localhost:3000
NEXT_PUBLIC_SENTRY_DSN=http://chave@localhost:8000/1
```

```
npm run dev
```

Abrir `http://localhost:3001`. Para rodar em produção: `npm run build` e depois `npm start`.

### Tratamento de erros

- `web/app/casos/error.tsx`: erros da fila de casos, do detalhe do caso e da página de testes. Envia o erro com `Sentry.captureException` dentro do `useEffect` e tem o botão "Tentar novamente", que chama o `reset()`.
- `web/app/denunciar/error.tsx`: erro ao carregar as postagens.
- `web/app/global-error.tsx`: erro no layout principal (`app/layout.tsx`). Tem `<html>` e `<body>` próprios porque substitui o layout inteiro. Acontece por exemplo quando a API está desligada, porque o layout busca a lista de usuários.

Erros de regra de negócio que a API devolve (justificativa curta, sem permissão, denunciar a própria postagem...) continuam aparecendo no aviso da tela, como antes, e não são tratados como falha do sistema.

### Testes de erro

Na aba **Testes de erro** (`http://localhost:3001/casos/testes`):

| Teste | O que acontece | Tela |
| --- | --- | --- |
| 1 - Erro no formulário de denúncia | lança `throw new Error("Falha ao processar formulário no client")` na renderização | `casos/error.tsx`, "Tentar novamente" volta ao formulário |
| 2 - API fora do ar | Server Component busca a fila numa API que não responde e lança erro antes de renderizar | `casos/error.tsx` |
| 3 - Erro ao aplicar banimento | Server Action tenta julgar procedente com banimento o caso #999999 e a API responde que o caso não existe | `casos/error.tsx` |
| 4 - Derrubar sistema | grava um cookie que faz o `layout.tsx` lançar erro | `global-error.tsx`, "Recarregar" volta ao sistema |

No `npm run dev` o Next mostra uma tela vermelha de erro por cima. Fechar no X ou com Esc para ver a tela de erro do sistema.

### O que chega no GlitchTip

- mensagem e stack trace (no `npm run dev` aparece o arquivo e a linha, ex: `app/casos/testes/api-fora-do-ar/page.tsx`)
- ambiente: `development` ou `production`
- release: `moderacao-web@1.0.0`
- usuário logado na tela (id e nome) e tag `perfil`
- tags `sistema` e `tela`
- extra: `digest` e página onde aconteceu o erro

Os erros que acontecem no servidor chegam duas vezes: uma pelo servidor (com a mensagem real) e outra pelo navegador (em produção o React esconde a mensagem e manda só o `digest`). O `digest` liga os dois eventos.

### Parar o GlitchTip

```
cd infra
docker compose down
```

### Evidências

Os prints estão na pasta `docs/`:

- `01-painel-de-testes.png`: aba de testes de erro
- `02-error-tsx-formulario.png`: `error.tsx` no erro do formulário (teste 1)
- `03-error-tsx-api-fora-do-ar.png`: `error.tsx` no erro do Server Component (teste 2)
- `04-global-error.png`: `global-error.tsx` (teste 4)

## Quinto trabalho: CQRS

O módulo principal (moderação de casos) foi refatorado para CQRS com o `@nestjs/cqrs`. Os antigos services genéricos (`CasoService`, `DenunciaService` e `SlaService`), que misturavam leitura e escrita, foram apagados. A tela antiga em `public/` também foi removida, porque usava os contratos antigos. Hoje a única tela é a do Next.js.

### Como o módulo foi dividido

```
src/modules/moderacao/
├── commands/      um Command (contrato de entrada) e um handler (regra + mutação) por intenção
├── queries/       uma Query (parâmetros) e um handler (consulta, sem efeito colateral) por tela
├── dtos/          modelos de leitura (Read Models) devolvidos pelas queries
├── controllers/   recebem o HTTP e só despacham para o CommandBus ou o QueryBus
├── agendador-sla.ts
└── moderacao.module.ts
```

**Commands (escrita).** O nome diz a intenção de negócio, e cada um devolve só o `id` do caso afetado:

| Command | O que faz |
| --- | --- |
| `RegistrarDenunciaCommand` | registra a denúncia e abre ou agrupa o caso da postagem |
| `AssumirCasoCommand` | o moderador assume o caso |
| `EscalonarCasoCommand` | sobe o caso para o supervisor |
| `JulgarCasoProcedenteCommand` | remove a postagem e aplica advertência ou banimento |
| `JulgarCasoImprocedenteCommand` | encerra o caso sem punição |
| `ReverterJulgamentoCommand` | desfaz o julgamento (restaura a postagem e revoga punições) |
| `EscalonarCasosVencidosCommand` | escalona os casos com SLA vencido (devolve a lista de ids) |

Os handlers das ações usam as transições do domínio (`domain/transicoes/`) pelo `executarTransicao`. Ele trava o caso, confere a matriz de permissões, roda as guardas, aplica a mudança e grava o histórico, tudo na mesma transação. Só os commands usam o `RepositorioEscrita`.

**Queries (leitura).** Não alteram nada e não rodam regras de escrita. Cada uma tem o próprio SQL e devolve um DTO já no formato da tela:

| Query | Read Model | O que já vem pronto para a tela |
| --- | --- | --- |
| `ListarCasosResumoQuery` | `CasoResumoReadDto` | faixa de urgência, prazo restante em texto, `slaVencido`, trecho da postagem, nomes e total de denúncias |
| `BuscarCasoPorIdQuery` | `CasoDetalheReadDto` | dados do caso e da postagem achatados, datas formatadas, punições como `ativa`/`revogada` e ações permitidas para quem está vendo |
| `ListarPostagensQuery` | `PostagemReadDto` | nome do autor e `podeDenunciar` (falso para a própria postagem ou postagem removida) |
| `ListarUsuariosQuery` | `UsuarioReadDto` | lista para a tela de login |
| `BuscarUsuarioPorIdQuery` | `UsuarioReadDto` | usada pelo `AuthGuard` para identificar quem fez a requisição |

**No Next.js**, os contratos também ficam separados: `web/lib/queries.ts` só faz `GET` e devolve os tipos de `web/lib/dtos.ts`, e `web/lib/commands.ts` só faz `POST` e recebe o `id`. Depois de um command, a tela busca o estado novo com uma query, como na mensagem "Caso #2 agora está IMPROCEDENTE.".

### Fluxo de um Command e de uma Query

```mermaid
flowchart LR
    subgraph Escrita
        A[Tela Next.js<br/>Server Action] -->|POST /casos/:id/julgar-procedente| B[CasosController]
        B -->|JulgarCasoProcedenteCommand| C[CommandBus]
        C --> D[JulgarCasoProcedenteHandler]
        D --> E[executarTransicao<br/>trava, permissões, guardas]
        E --> F[(PostgreSQL<br/>transação)]
        D -->|"{ id }"| A
    end

    subgraph Leitura
        G[Tela Next.js<br/>Server Component] -->|GET /casos/:id| H[CasosController]
        H -->|BuscarCasoPorIdQuery| I[QueryBus]
        I --> J[BuscarCasoPorIdHandler]
        J -->|SELECT| K[(PostgreSQL)]
        J -->|CasoDetalheReadDto| G
    end
```

### Como testar

Com o banco e a API rodando:

```
npm run db:reset
npm run teste:concorrencia
```

O teste foi atualizado para os contratos novos: confere que o command devolve só o `id` e lê o resultado de cada ação pelas queries.

