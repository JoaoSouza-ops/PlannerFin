# Especificação de Regras de Negócio — PlannerFin

> **Fonte única das regras de negócio do projeto.** Qualquer alteração nestas regras exige aprovação explícita antes da implementação.

Este documento consolida todas as regras de negócio, fórmulas, casos de borda e exemplos numéricos do aplicativo **PlannerFin** _(nome provisório)_, para Web PWA e Android.

---

## 1. Escopo por Versão

- **MVP (v1.0):** Contas Bancárias, Categorias, Lançamentos (receitas, despesas, transferências e fixas), Cartão de Crédito (compras, parcelas, faturas e limite), Orçamento (3 pilares), Dashboard e Backup (JSON/CSV).
- **Pós-MVP (v1.1+):** Investimentos (aportes/resgates atômicos), Metas Financeiras, Dívidas com Juros, Balanço Plurianual, Calendário & Notificações, Sincronização em Nuvem opcional (Supabase) e publicação na Google Play Store (Capacitor Android).

---

## 2. Representação Monetária, Datas e IDs

- **Dinheiro:** todos os valores monetários são armazenados, somados, subtraídos e comparados em **centavos inteiros** (`MoneyCents`), sempre como **inteiros seguros** (`Number.isSafeInteger`).
  - Valores informados em lançamentos e compras devem ser **maiores que zero** (`> 0`); o **tipo** do registro define se a movimentação é entrada, saída ou estorno _(o comportamento detalhado de estorno nas fórmulas permanece em aberto para especificação posterior)_.
  - **Saldos e sobras podem ser negativos** (ex.: saldo em conta, saldo de caixa e sobra do orçamento).
  - Percentuais e taxas podem usar `number`, mas todo resultado monetário derivado deve ser arredondado para centavos inteiros por uma única função centralizada (**meio para cima, em valor absoluto** — _half away from zero_). A conversão para texto formatado ocorre somente na interface via `Intl.NumberFormat`.
- **Percentuais no domínio:** representados como **razões** (`0.8` = `80%`, `0.02` = `2%`). A formatação para exibição percentual fica exclusivamente na camada de interface.
- **Datas de negócio:** todas as datas de negócio são **datas civis** no formato `"YYYY-MM-DD"`, sem fuso horário.
- **Identificadores:** todos os IDs de entidades são **UUIDs**.

---

## 3. Regra 1 — Separação Estrita: Indicadores de Caixa vs. Orçamento

**Caixa** e **Orçamento** são métricas estritamente separadas para eliminar dupla contagem de fatura de cartão de crédito:

### 3.1. Indicadores de Caixa (Fluxo Real nas Contas Bancárias)

- **Receitas de Caixa (Pagas):** soma de lançamentos do tipo `Receita` com status `Pago` no mês/ano (exclui `Transferência` e resgates de investimento).
- **Despesas de Caixa (Pagas):** soma de lançamentos do tipo `Despesa` com status `Pago` no mês/ano (inclui pagamentos de `Fatura do Cartão`; exclui `Transferência` e aportes).
- **Saldo de Caixa do Mês:** `Receitas de Caixa - Despesas de Caixa`.

### 3.2. Indicadores de Orçamento (Gasto Real por Categoria)

- **Gasto Orçamentário Realizado:** soma de **Despesas Pagas em Conta** (excluindo `Fatura do Cartão` e `Transferência`) no mês/ano **+** soma de **Compras/Parcelas no Cartão de Crédito** com vencimento naquele mês/ano.
  - O pagamento da `Fatura do Cartão` **nunca** entra no Gasto Orçamentário.
  - Despesas em conta com status `Pendente` entram apenas em indicadores de _Previsto_, não no Realizado.
- **Sobra do Orçamento:** `Orçado Mensal Total - Gasto Orçamentário Realizado`.
- **% de Atingimento do Orçamento:** `Gasto Orçamentário Realizado / Orçado Mensal Total` (`0%` se Orçado = `0`).
- **Orçamento por 3 Pilares:** _Essencial_, _Estilo de Vida_ e _Investimentos e Dívidas_, exibindo `Planejado`, `Realizado`, `Atingimento (%)` e `% sobre Receita Planejada`.

### Exemplo Numérico (Regra 1)

- **Orçado Mensal Total:** `R$ 3.000,00`
- **Movimentações em Conta (Pagas no mês):**
  - Aluguel (`Essencial`): `R$ 1.200,00`
  - Pagamento de Fatura do Cartão (`Fatura do Cartão`): `R$ 1.500,00`
  - Salário (`Receita`): `R$ 5.000,00`
- **Compras no Cartão com vencimento no mês:**
  - Alimentação (`Essencial`): `R$ 800,00`
  - Lazer (`Estilo de Vida`): `R$ 400,00`
- **Resultados:**
  - **Caixa:** Receitas = `R$ 5.000,00` | Despesas de Caixa = `R$ 2.700,00` (`1.200 + 1.500`) | Saldo de Caixa do Mês = **`R$ 2.300,00`**.
  - **Orçamento:** Gasto Orçamentário Realizado = **`R$ 2.400,00`** (`1.200 + 800 + 400`, sem contar a fatura).
  - **Sobra do Orçamento:** `3.000,00 - 2.400,00` = **`R$ 600,00`**.
  - **% de Atingimento:** `2.400,00 / 3.000,00` = **`80,0%`**.

---

## 4. Regra 2 — Saldo das Contas com Transferências e Data do Saldo Inicial

- **Transferência Atômica:** operação única com `conta_origem_id`, `conta_destino_id`, `valor`, `data` e `status` (`Pago` | `Pendente`). Não afeta totais globais de Receitas, Despesas nem Orçamento.
- **Corte Inclusivo pela Data do Saldo Inicial (`data_saldo_inicial`):**
  - Somente movimentações com `status = Pago` e `data >= data_saldo_inicial` alteram o saldo atual da conta (o saldo inicial representa o saldo de abertura daquele dia).
  - Movimentações pagas anteriores a `data_saldo_inicial` permanecem consultáveis no histórico, mas não alteram o saldo consolidado.
- **Fórmula do Saldo Atual da Conta `c`:**
  - `Saldo(c) = Saldo Inicial(c) + Receitas Pagas(d >= d0) - Despesas Pagas(d >= d0) + Transf. Recebidas(d >= d0) - Transf. Enviadas(d >= d0) + Resgates(d >= d0) - Aportes(d >= d0)`

### Exemplo Numérico (Regra 2)

- **Conta A:** Saldo Inicial = `R$ 1.000,00` em `01/03/2026`.
- **Conta B:** Saldo Inicial = `R$ 500,00` em `01/03/2026`.
- **Eventos:**
  1. `25/02/2026` — Despesa paga de `R$ 200,00` na Conta A _(anterior a `01/03/2026` → ignorada no saldo)_.
  2. `05/03/2026` — Receita paga de `R$ 3.000,00` na Conta A.
  3. `10/03/2026` — Transferência paga de `R$ 600,00` da Conta A → Conta B.
- **Saldos Resultantes:**
  - **Conta A:** `1.000,00 + 3.000,00 - 600,00` = **`R$ 3.400,00`**
  - **Conta B:** `500,00 + 600,00` = **`R$ 1.100,00`**
  - **Saldo Total em Contas:** **`R$ 4.500,00`** (Receitas do mês = `R$ 3.000,00`, Despesas do mês = `R$ 0,00`).

---

## 5. Regra 3 — Casos de Borda do Cartão de Crédito

### 5.1. Compra no Dia do Fechamento

- Compras realizadas **no dia do fechamento ou após** (`dia_compra >= dia_fechamento`) entram no **ciclo seguinte**; compras anteriores (`dia_compra < dia_fechamento`) entram no ciclo atual.
- Determinação do mês de vencimento da 1ª fatura:
  1. Se `dia_compra < dia_fechamento`, o fechamento ocorre no mês da compra (`M_fech = M`); se `dia_compra >= dia_fechamento`, ocorre no mês seguinte (`M_fech = M + 1`).
  2. Se `dia_vencimento > dia_fechamento`, a fatura vence em `M_fech`; se `dia_vencimento <= dia_fechamento`, vence em `M_fech + 1`.
- **Exemplo Numérico:**
  - _Cartão fecha dia 10, vence dia 17:_ compra em `09/03` → fatura **`17/03`**; compra em `10/03` → fatura **`17/04`**.
  - _Cartão fecha dia 25, vence dia 05:_ compra em `24/03` → fatura **`05/04`**; compra em `25/03` → fatura **`05/05`**.

### 5.2. Meses sem Dia 29–31

- Para qualquer mês `(ano, mes)`, o dia efetivo é `min(dia_configurado, ultimo_dia_do_mes(ano, mes))`, calculado sempre a partir do **dia original configurado** (sem propagar o ajuste para meses seguintes).
- **Exemplo Numérico:** Cartão com vencimento dia `31`, compra em `3x` iniciando em Jan/2026:
  - Parcela 1/3: **`31/01/2026`**
  - Parcela 2/3: **`28/02/2026`** _(ou `29/02` em anos bissextos)_
  - Parcela 3/3: **`31/03/2026`**

### 5.3. Centavos que Sobram nas Parcelas

- Em centavos inteiros: `base = floor(totalCents / N)` e `resto = totalCents % N`.
- **Resto na 1ª parcela:** Parcela 1 = `base + resto`; Parcelas `2..N` = `base`. A soma das parcelas é sempre exatamente igual a `totalCents`.
- **Exemplo Numérico:**
  - `R$ 100,00` (`10000` centavos) em `3x`: **1/3 = `R$ 33,34`**, **2/3 = `R$ 33,33`**, **3/3 = `R$ 33,33`** (Soma = `R$ 100,00`).
  - `R$ 100,00` em `6x`: **1/6 = `R$ 16,70`** + **5 parcelas de `R$ 16,66`** (Soma = `R$ 100,00`).

### 5.4. Pagamento Parcial de Fatura

- Uma fatura `(cartao_id, ano, mes)` aceita múltiplos pagamentos. Cada pagamento gera uma saída atômica na conta bancária (categoria sistêmica `Fatura do Cartão`) vinculada à fatura.
- `Valor Pendente = max(0, Valor da Fatura - Soma dos Pagamentos)`.
- Estados: `Em aberto` (`pago = 0`), `Paga parcialmente` (`0 < pago < fatura`), `Paga` (`pago >= fatura`).
- O valor pendente continua comprometendo o limite até ser quitado.
- **Exemplo Numérico:** Fatura Out/2026 = `R$ 1.500,00` (Limite = `R$ 5.000,00`):
  - Pagamento 1 = `R$ 900,00`: Conta `-R$ 900,00`, Despesa de Caixa `+R$ 900,00`, Fatura = **`Paga parcialmente`** (`Pago: R$ 900,00`, `Pendente: R$ 600,00`), limite liberado em `R$ 900,00`.
  - Pagamento 2 = `R$ 600,00`: Fatura = **`Paga`** (`Pago: R$ 1.500,00`, `Pendente: R$ 0,00`), limite totalmente liberado.

### 5.5. Parcelas Futuras no Limite do Cartão

- Todas as parcelas em aberto (vencidas não pagas + mês atual + parcelas futuras) comprometem o limite imediatamente na compra e são liberadas conforme os pagamentos:
  - `Limite Comprometido(c) = Soma em todas as faturas de c de max(0, Valor Fatura - Valor Pago)`
  - `Limite Disponível(c) = Limite Total(c) - Limite Comprometido(c)`
- **Exemplo Numérico:** Cartão com `Limite Total = R$ 5.000,00`, compra de `R$ 1.200,00` em `4x de R$ 300,00` (Abr, Mai, Jun, Jul):
  - Antes de pagar: Fatura de Abr = `R$ 300,00` | **Limite Comprometido = `R$ 1.200,00`** | **Limite Disponível = `R$ 3.800,00`**.
  - Após pagar Abr (`R$ 300,00`): **Limite Comprometido = `R$ 900,00`** | **Limite Disponível = `R$ 4.100,00`**.

---

## 6. Regras Pós-MVP (Documentadas para Consistência Arquitetural)

### 6.1. Aportes e Resgates Atômicos (Conta ↔ Investimento — Pós-MVP v1.1)

- **Aporte:** operação única que debita a Conta Bancária e credita a Classe de Investimento (_Reserva de Emergência_, _Renda Fixa_ ou _Renda Variável_). Mantém o **Patrimônio Total** constante, não entra em despesas de consumo e conta como realizado no pilar _Investimentos e Dívidas_ do Orçamento.
- **Resgate:** operação única que debita o Investimento e credita a Conta Bancária. Mantém o **Patrimônio Total** constante e não infla receitas operacionais.
- **Exemplo Numérico:** Conta A = `R$ 5.000,00`, Renda Fixa = `R$ 2.000,00` (Patrimônio = `R$ 7.000,00`). Aporte de `R$ 1.000,00` → Conta A = `R$ 4.000,00`, Renda Fixa = `R$ 3.000,00` (Patrimônio = `R$ 7.000,00`, Orçamento _Investimentos_ `+R$ 1.000,00`). Resgate de `R$ 400,00` → Conta A = `R$ 4.400,00`, Renda Fixa = `R$ 2.600,00` (Patrimônio = `R$ 7.000,00`).

### 6.2. Cálculo de Dívidas com Juros (Pós-MVP v1.2)

- **Modo A — Tabela Price (com taxa mensal `i > 0`):** calcula parcela fixa `PMT`, separa `Juros_k` e `Amortizacao_k` a cada mês, ajusta a última parcela para zerar o saldo principal e exibe separadamente **Saldo Principal (Quitação Hoje)** e **Total Restante das Parcelas (com Juros)**.
  - _Exemplo:_ `Principal = R$ 10.000,00`, `2% a.m.`, `12x` → `PMT = R$ 945,60` (última `R$ 945,55`, total `R$ 11.347,15`). Parcela 1: Juros `R$ 200,00`, Amortização `R$ 745,60`, Principal `R$ 9.254,40`. Parcela 2: Juros `R$ 185,09`, Amortização `R$ 760,51`, Principal `R$ 8.493,89`. Após 2 parcelas: Pago `R$ 1.891,20`, Principal restante **`R$ 8.493,89`**, Total restante **`R$ 9.455,95`**.
- **Modo B — Acordo / Parcela Fixa Informada:** `Total do Acordo = valor_parcela * n`, `Juros Embutidos = max(0, Total - principal)`, `Saldo Restante = (n - pagas) * valor_parcela` (nunca negativo).
  - _Exemplo:_ Dívida `R$ 10.000,00` em `12x de R$ 1.000,00` (`Total = R$ 12.000,00`). Após 11 pagas: Pago `R$ 11.000,00`, **Saldo Restante = `R$ 1.000,00`**.
