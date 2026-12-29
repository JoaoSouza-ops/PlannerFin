# AGENTS.md — PlannerFin

> Nome provisório do projeto. Este arquivo contém apenas o que vale para toda tarefa. Regras detalhadas ficam nas skills (`.agents/skills/`) e na fonte única de regras de negócio (`docs/business-rules.md`).

## Visão do Produto

Aplicativo open-source de planejamento financeiro pessoal, **Web-first (PWA)** e preparado para **Android (Google Play Store)** via Capacitor, com armazenamento **offline-first** (Dexie.js/IndexedDB) e sincronização em nuvem opcional no pós-MVP.

- **Escopo do MVP (v1.0):** Contas, Categorias, Lançamentos, Cartão de Crédito, Orçamento, Dashboard e Backup (JSON/CSV).
- **Fonte única de regras de negócio:** `docs/business-rules.md`.
- **Plano do projeto:** `docs/implementation-plan.md`.
- **Decisões arquiteturais (ADRs):** `docs/adr/`.

## Stack Alvo

- **Linguagem:** TypeScript (`strict`, alvo `~5.9.3`)
- **Frontend Web / PWA:** React 19, Vite, Tailwind CSS, Recharts, Lucide, `i18next`
- **Persistência local:** Dexie.js (IndexedDB) + validação Zod no backup
- **Mobile (pós-MVP):** Capacitor Android (`.aab`)
- **Testes:** Vitest (unitários no domínio)

## Comandos

### Ativos (governança)

- `npm run format:check` — verifica formatação Prettier
- `npm run format` — formata arquivos com Prettier
- `npm run lint` — executa ESLint (Flat Config + limites de camadas)
- `npm run check:hygiene` — bloqueia links `file:///`, caminhos locais de usuário, arquivos `.env` e chaves Android versionados (incluindo `android/`, exceto saídas de build)

### Pendentes (serão criados no scaffold do MVP)

- `npm run dev` — `[Pendente]` servidor local de desenvolvimento
- `npm run typecheck` — `[Pendente]` verificação de tipos (`tsc --noEmit` + `tsc -p tsconfig.domain.json --noEmit`) sobre `src/`
- `npm run test` — `[Pendente]` execução da suíte Vitest
- `npm run build` — `[Pendente]` build de produção PWA

## Arquitetura e Limites entre Camadas

```text
src/domain/     → Motor financeiro puro (zero React, Dexie, Capacitor, DOM ou I/O)
src/data/       → Persistência Dexie.js, seed, backup JSON/CSV e sync futuro
src/features/   → Telas e fluxos por domínio (consome domain e data)
src/components/ → Componentes visuais reutilizáveis e layout responsivo
src/i18n/       → Dicionários `i18next` (apenas `pt-BR` obrigatório no MVP; estrutura pronta para outros idiomas) e formatadores `Intl`
```

- Os limites de `src/domain/` (sem DOM, I/O ou imports externos, inclusive em subpastas) são verificados automaticamente pelo ESLint e por `tsconfig.domain.json`.

## Regras Invariantes

1. **Dinheiro em centavos inteiros (`MoneyCents`):** armazenar, somar, subtrair e comparar valores monetários sempre em centavos inteiros. Percentuais e taxas podem usar `number`, mas todo resultado monetário derivado deve ser arredondado para centavos inteiros por uma única função centralizada (arredondamento meio para cima, em valor absoluto — _half away from zero_). Converter para exibição apenas na camada de apresentação via `Intl.NumberFormat`.
2. **Datas de negócio civis (`YYYY-MM-DD`):** toda data de negócio é representada como data civil no formato `"YYYY-MM-DD"`, sem fuso horário.
3. **IDs como UUIDs:** todos os identificadores de entidades são UUIDs.
4. **Idiomas:**
   - **Código** (arquivos, tipos, funções, variáveis, testes) e **mensagens de commit** (Conventional Commits): **inglês**.
   - **Documentação, ADRs, skills e templates internos:** **português (`pt-BR`)**.
   - **Interface do usuário (UI):** textos externalizados em chaves `i18next`; no MVP, apenas `pt-BR` é obrigatório.
5. **Privacidade:** nunca versionar dados pessoais, IDs de documentos externos, links `file:///`, segredos (`.env`) ou chaves de assinatura Android.
6. **Papéis:** usar **"mantenedor"** para quem aprova decisões e publicações do repositório e **"usuário"** para quem usa o aplicativo.

## Definição de Pronto

Uma tarefa só está pronta quando:

- Atende integralmente a `docs/business-rules.md` (sem introduzir divergências silenciosas).
- Passa em todas as verificações ativas (`format:check`, `lint`, `check:hygiene` e, quando criados, `typecheck`, `test` e `build`).
- Cobre casos de borda com testes quando tocar em `src/domain/` ou `src/data/`.
- Atualiza `docs/adr/` se houver nova decisão arquitetural relevante.

## Autonomia do Agente e O que Exige Aprovação Explícita do Mantenedor

- **Permitido sem aprovação prévia:** criar branches locais e fazer commits locais (em Conventional Commits).
- **Exige aprovação explícita do mantenedor:**
  - Alterar ou divergir de qualquer regra de negócio em `docs/business-rules.md`.
  - Fazer `git push`, criar tag de versão, fazer deploy, publicar release ou enviar build para a Google Play Store.
  - Executar migrações destrutivas de banco de dados, quebrar compatibilidade de backup JSON ou aplicar migrações SQL em produção.
  - Adicionar ou substituir qualquer dependência nova no projeto.
