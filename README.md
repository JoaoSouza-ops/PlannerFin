# PlannerFin _(nome provisório)_

Aplicativo open-source de planejamento financeiro pessoal — **Web-first (PWA)** com preparação para **Android (Google Play Store)** via Capacitor, armazenamento **offline-first** e precisão contábil em centavos inteiros.

> **Status atual:** Fase de governança e especificação concluída. O código da aplicação (MVP v1.0) ainda será inicializado.

## Escopo do MVP (v1.0)

- **Contas Bancárias:** saldo inicial com data de corte inclusiva (`>=`) e cálculo de saldo com transferências atômicas.
- **Categorias:** 3 pilares de despesa (_Essencial_, _Estilo de Vida_, _Investimentos e Dívidas_), receitas e categorias sistêmicas protegidas.
- **Lançamentos:** receitas, despesas, transferências entre contas e despesas fixas/recorrentes.
- **Cartão de Crédito:** compras à vista/parceladas, ciclo de fechamento, meses curtos (29–31), resto de centavos na 1ª parcela, pagamento parcial/múltiplo de fatura e limite real descontando parcelas futuras.
- **Orçamento:** planejado vs. realizado por categoria (incluindo cartão e excluindo pagamento de fatura).
- **Dashboard:** indicadores de **Caixa** e **Orçamento** estritamente separados.
- **Backup:** exportação e importação em JSON (com validação de schema) e exportação CSV.

Módulos previstos para o **Pós-MVP**: Investimentos (aportes/resgates atômicos), Metas, Dívidas com Juros (Tabela Price e Acordo Fixo), Balanço Plurianual, Calendário/Notificações, sincronização opcional em nuvem (Supabase) e publicação na Google Play Store.

## Documentação

- [Regras de Negócio (Fonte Única)](docs/business-rules.md)
- [Plano de Arquitetura e Implementação](docs/implementation-plan.md)
- [Decisões Arquiteturais (ADRs)](docs/adr/README.md)
- [Política de Privacidade (Rascunho)](docs/PRIVACY.md)
- [Guia de Contribuição](CONTRIBUTING.md)
- [Política de Segurança](SECURITY.md)

## Requisitos

- **Node.js:** `22` (veja `.nvmrc`; mínimo `>=22.12.0`)
- **npm:** `>=10`

## Comandos

### Ativos hoje (governança)

```bash
npm install
npm run format:check
npm run format
npm run lint
npm run check:hygiene
```

### Pendentes (scaffold do MVP)

- `npm run dev` — `[Pendente]`
- `npm run typecheck` — `[Pendente]`
- `npm run test` — `[Pendente]`
- `npm run build` — `[Pendente]`

## Licença

Distribuído sob a licença [MIT](LICENSE).
