# Questões em Aberto — PlannerFin

Este documento registra os achados da revisão de governança que ainda não foram fechados e indica em qual etapa de [`docs/implementation-plan.md`](implementation-plan.md) cada item deve ser resolvido.

---

## Etapa 1 — Scaffold e Domínio Puro Testado

1. **Remoção coordenada dos marcadores `[Pendente]` e ativação de `typecheck`/`test`/`build`:**
   - Ao criar o scaffold do MVP, configurar `npm run dev`, `npm run typecheck` (executando `tsc --noEmit` e `tsc -p tsconfig.domain.json --noEmit`), `npm run test` e `npm run build`, e atualizar os marcadores `[Pendente]` em `AGENTS.md`, `CONTRIBUTING.md`, `.github/workflows/ci.yml`, skills e `docs/adr/0002`.
2. **Contrato numérico de percentuais e validação de entradas monetárias:**
   - Definir se percentuais retornados por `src/domain/` usam razão (`0–1`, compatível com `Intl.NumberFormat({ style: 'percent' })`), escala (`0–100`) ou _basis points_ inteiros.
   - Definir validação padrão de `Number.isSafeInteger` para `MoneyCents` e precisar o significado de _"negativos controlados"_ (saldo negativo permitido, estornos, rejeição de inputs negativos).
3. **Casos de borda do domínio ainda sem especificação fechada em `docs/business-rules.md`:**
   - Despesas fixas/recorrentes: geração automática ou sob demanda, meses sem dia 29–31 e semântica de edição/exclusão (só ocorrência, esta e futuras, ou toda a série).
   - Lançamentos pagos anteriores à `initialBalanceDate`: definir se entram ou não nos indicadores de **Caixa** e **Orçamento** do mês.
   - Cartão de crédito: comportamento de estorno/reembolso e de pagamento acima do valor total da fatura (crédito a favor vs. bloqueio).
   - Validações de integridade no domínio: compra com `installments <= 0` ou `amountCents <= 0`, transferência para a mesma conta (`sourceAccountId === targetAccountId`), exclusão de conta/categoria com lançamentos vinculados e proteção contra edição/exclusão de categorias sistêmicas.
   - Multi-moeda com casas decimais diferentes de 2 (ex.: `JPY` com 0 casas, `KWD` com 3 casas): definir se `MoneyCents` assume 2 casas no MVP e fica parametrizável apenas no pós-MVP.
4. **Critérios objetivos para criação de ADRs:**
   - Definir gatilhos concretos para o que configura uma _"decisão arquitetural relevante"_ em `docs/adr/` (ex.: estratégia de estado, roteamento, formato de backup, troca de lib).
5. **Fronteiras entre as demais camadas arquiteturais:**
   - Definir regras de dependência (e eventual enforcement no ESLint) entre `src/data/`, `src/components/`, `src/features/` e `src/i18n/`, além do local canônico de schemas Zod e helpers compartilhados.

---

## Etapa 2 — Persistência Local, Backup e Shell Responsivo

1. **Escopo de testes em `src/data/` e ambiente de teste para IndexedDB:**
   - Alinhar a descrição de testes em `AGENTS.md` (não restringir Vitest ao domínio) e em `.agents/skills/code-review/SKILL.md` (cobrar testes em `src/data/`, migrações Dexie e validação de backup).
   - Definir com aprovação do mantenedor o ambiente de simulação de IndexedDB nos testes (ex.: `fake-indexeddb`).
2. **Critérios objetivos de `schemaVersion`, "upgrades críticos" e índices Dexie:**
   - Definir se adições retrocompatíveis (ex.: campo opcional novo) incrementam `schemaVersion` no backup JSON.
   - Definir o que caracteriza um _"upgrade crítico"_ e qual mecanismo de UX avisa o usuário para exportar backup antes da execução automática do `upgrade()` no Dexie.
   - Definir índices compostos do Dexie para consultas frequentes (ex.: competência mês/ano, conta + data, cartão + competência).
3. **Exportação CSV e proteção contra CSV Formula Injection:**
   - Especificar separador (`,` vs. `;`), encoding (UTF-8 com BOM para Excel `pt-BR`), escape de fórmulas iniciadas por `=`, `+`, `-` ou `@` (_CSV Formula Injection_) e incluir cobertura correspondente nas skills `testing` e `code-review`.
4. **Proteção contra abuso na importação de backup JSON:**
   - Definir limite de tamanho/profundidade do arquivo importado e política de validação estrita (`.strict()` no Zod contra campos inesperados) em `src/data/` e na skill `code-review`.

---

## Etapa 3 — Telas do MVP

1. **Regra funcional para cópia de orçamento entre meses:**
   - Especificar comportamento quando o mês destino já possui valores planejados (sobrescrever, mesclar ou exigir confirmação) e incluir testes correspondentes.
2. **Revisão de segurança de UI e conformidade `i18n` em `code-review`:**
   - Incluir no checklist de `.agents/skills/code-review/SKILL.md` checagem de strings hardcoded fora de `src/i18n/` e validação de URLs (`javascript:`) onde houver links dinâmicos.
3. **Separar checagens automáticas vs. manuais de `a11y` e refinar gravidades em `code-review`:**
   - Distinguir o que `eslint-plugin-jsx-a11y` já valida do que exige inspeção manual (contraste, foco visível, dependência de cor).
   - Definir critério objetivo (ex.: WCAG 2.1 AA) para separar gravidade **Alto** vs. **Médio** em acessibilidade e cobertura de casos de borda.

---

## Etapa 4 — Verificação Ponta a Ponta

1. **Procedimento reproduzível de validação Web/PWA e fluxo de deploy:**
   - Definir em `.agents/skills/release-deploy/SKILL.md` o procedimento concreto de validação (ex.: `vite preview`, teste offline no navegador, checagem de Service Worker/Lighthouse) e o provedor/fluxo oficial de deploy Web.
2. **Revisão de `docs/PRIVACY.md` para a v1.0, auditoria de dependências e idioma do `CHANGELOG.md`:**
   - Remover o status de rascunho de `docs/PRIVACY.md` antes da v1.0 (não apenas no checklist Android pós-MVP).
   - Incluir verificação de vulnerabilidades/licenças (`npm audit` e compatibilidade MIT) no checklist de release.
   - Padronizar explicitamente o idioma das entradas de `CHANGELOG.md` (`pt-BR`, alinhado à documentação).

---

## Pós-MVP (v1.1 – v1.3)

1. **Idiomas pós-MVP (`en-US` vs. `es-ES`):**
   - Alinhar quais idiomas adicionais entram após o MVP entre `AGENTS.md` e `docs/implementation-plan.md`.
2. **Sincronização em nuvem (Supabase — v1.3):**
   - Definir estratégia de resolução de conflitos offline ↔ nuvem e fluxo de migração inicial dos dados locais no IndexedDB ao ativar a conta.
   - Adicionar revisão de migrações SQL e políticas RLS no checklist de `.agents/skills/code-review/SKILL.md`.
