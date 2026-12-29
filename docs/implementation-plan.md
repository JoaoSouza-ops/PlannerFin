# Plano de Arquitetura e Implementação — PlannerFin _(nome provisório)_

Este documento define o plano técnico do MVP v1.0 e o roadmap pós-MVP. A fonte única das regras de negócio é [`docs/business-rules.md`](business-rules.md).

---

## 1. Decisões Técnicas

| Camada                 | Tecnologia                                                                               | Objetivo                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **Linguagem**          | TypeScript (`strict`, `~5.9.3`)                                                          | Segurança de tipos para regras financeiras e compatibilidade com `typescript-eslint`.       |
| **Web / PWA**          | React 19 + Vite + Tailwind CSS + Recharts + Lucide + `vite-plugin-pwa`                   | SPA/PWA rápido, 100% offline e compatível com empacotamento Capacitor.                      |
| **Android (Pós-MVP)**  | Capacitor (`@capacitor/core`, `@capacitor/android`)                                      | Gera projeto Android nativo (Gradle/Kotlin) para compilação de `.aab` na Google Play Store. |
| **Domínio Financeiro** | Funções puras em `src/domain/` + `MoneyCents` + Vitest                                   | Precisão contábil exata com cobertura de testes nos casos de borda.                         |
| **Persistência Local** | Dexie.js (IndexedDB) + Backup JSON/CSV (Zod)                                             | Uso imediato offline-first sem login obrigatório.                                           |
| **i18n e Multi-moeda** | `i18next` + `Intl.NumberFormat`                                                          | Padrão `pt-BR` / `BRL`, preparado para `en-US` / `es-ES` e múltiplas moedas.                |
| **Governança / CI**    | ESLint 9 Flat Config, Prettier, Commitlint, Husky v9, GitHub Actions, CodeQL, Dependabot | Qualidade, privacidade e limites de camadas verificados por ferramenta.                     |

---

## 2. Escopo do MVP (v1.0) vs. Pós-MVP

### MVP v1.0

1. **Contas Bancárias:** cadastro, saldo inicial + data de corte inclusiva (`>=`), saldo atual com transferências.
2. **Categorias:** 3 pilares (_Essencial_, _Estilo de Vida_, _Investimentos e Dívidas_) + receitas + sistêmicas protegidas (`Fatura do Cartão`, `Transferência`).
3. **Lançamentos:** receitas, despesas, transferências atômicas e despesas fixas/recorrentes.
4. **Cartão de Crédito:** cadastro, compras à vista/parceladas (fechamento, meses sem 29–31, resto de centavos na 1ª parcela), faturas com pagamento total/parcial e limite real com parcelas futuras.
5. **Orçamento:** grade mensal por 3 pilares comparando planejado com gasto por categoria (incluindo cartão, sem contar pagamento de fatura) e cópia entre meses.
6. **Dashboard:** blocos separados de **Caixa** e **Orçamento**, insight Top 3 gastos, gráfico anual, resumo de cartões e distribuição de receitas.
7. **Backup:** exportação/importação JSON validada com Zod + exportação CSV.

### Pós-MVP (Roadmap)

- **v1.1:** Investimentos (aportes e resgates atômicos Conta ↔ Investimento) e Metas Financeiras.
- **v1.2:** Dívidas com Juros (Tabela Price e Acordo Fixo), Balanço Plurianual, Calendário Unificado e Notificações Locais/Push.
- **v1.3:** Sincronização opcional em nuvem (Supabase com PostgreSQL + RLS) e empacotamento/publicação na Google Play Store (`.aab`).

---

## 3. Fases de Execução do MVP

1. **Etapa 0 (Atual) — Governança:** `AGENTS.md`, skills, docs, ADRs, padrões automatizados, hooks, CI, CodeQL e Dependabot.
2. **Etapa 1 — Scaffold e Domínio Puro Testado:** Vite + React + Tailwind + Vitest + `src/domain/` completo com 100% dos casos de borda testados.
3. **Etapa 2 — Persistência Local, Backup e Shell Responsivo:** Dexie.js, seed inicial, backup/restore JSON/CSV, layout responsivo (Sidebar Desktop + BottomNav Mobile), tema claro/escuro e seletor global de Mês/Ano.
4. **Etapa 3 — Telas do MVP:** Contas, Categorias, Lançamentos, Cartão de Crédito, Orçamento, Dashboard e Backup.
5. **Etapa 4 — Verificação Ponta a Ponta:** testes automatizados, build de produção, revisão com skill `code-review` e validação interativa no navegador (desktop e mobile).
