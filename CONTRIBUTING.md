# Guia de Contribuição

Contribuições são muito bem-vindas! Este projeto é mantido de forma enxuta, então priorizamos clareza, testes no motor financeiro e automação.

## Idiomas do Repositório

- **Código** (arquivos, tipos, funções, variáveis, testes) e **mensagens de commit**: **inglês**.
- **Documentação, ADRs, issues e PRs:** **português (`pt-BR`)** (contribuições em inglês também são bem-vindas).

## Antes de Começar

1. Leia [`docs/business-rules.md`](docs/business-rules.md) — é a fonte única das regras financeiras.
2. Confira o escopo do MVP e do roadmap em [`docs/implementation-plan.md`](docs/implementation-plan.md).
3. Consulte [`docs/adr/README.md`](docs/adr/README.md) para entender as decisões arquiteturais já tomadas.

## Ambiente Local

- Use **Node.js 22** (conforme `.nvmrc`, mínimo `>=22.12.0`).
- Instale as dependências (isso ativa os hooks do Husky automaticamente):

```bash
npm install
```

## Padrão de Commits e Versionamento

- **Conventional Commits** em inglês (verificado automaticamente no hook `commit-msg` e no CI):
  - Exemplos: `feat(credit-card): add installment remainder rule`, `fix(accounts): include initial balance date`, `docs: update privacy draft`, `chore(deps): update eslint`.
- **Versionamento Semântico (SemVer)** com histórico em [`CHANGELOG.md`](CHANGELOG.md).

## Fluxo de Pull Request

1. Crie uma branch a partir de `main` (ex.: `feat/credit-card-engine` ou `fix/account-balance-cutoff`).
2. Mantenha o escopo do PR focado e pequeno.
3. Rode as verificações ativas antes de abrir o PR:
   - `npm run check:hygiene`
   - `npm run format:check`
   - `npm run lint`
   - _(Pendentes até o scaffold do MVP: `npm run typecheck`, `npm run test`, `npm run build`)_
4. Se uma decisão arquitetural relevante for tomada, registre um novo ADR em `docs/adr/` usando `docs/adr/0000-template.md`.
5. Nunca inclua dados pessoais, arquivos `.env`, links `file:///` ou chaves de assinatura Android.
