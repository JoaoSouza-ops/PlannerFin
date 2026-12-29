---
name: testing
description: >-
  Projeta, implementa e verifica testes automatizados para o motor financeiro e casos
  de borda do PlannerFin. Use sempre que criar ou alterar cálculos em src/domain/,
  regras de saldo, cartão de crédito, orçamento, backup ou módulos futuros de
  investimentos e dívidas.
---

# Testes do Motor Financeiro — PlannerFin

Use esta skill para garantir precisão contábil absoluta em centavos inteiros (`MoneyCents`) e cobertura explícita dos casos de borda definidos em `docs/business-rules.md`.

## Passo a Passo

1. **Consultar a especificação:**
   - Leia `docs/business-rules.md` antes de escrever ou alterar testes para confirmar os exemplos numéricos de referência.
2. **Garantir cobertura obrigatória dos casos de borda do MVP:**
   - **Dinheiro (`money`):** soma/subtração em centavos inteiros, valores zerados, negativos controlados, função única de arredondamento para centavos (**meio para cima, em valor absoluto** — incluindo `.5` positivo e negativo) para resultados monetários derivados de percentuais/taxas, e divisão inexata com resto na **1ª parcela** (ex.: `10000` centavos em `3x` → `3334, 3333, 3333`; `10000` em `6x` → `1670` + `5 × 1666`).
   - **Caixa vs. Orçamento:** pagamento de fatura entra em Despesas de Caixa e **não** entra em Gasto Orçamentário; compras no cartão entram no Orçamento por categoria; despesas pendentes em conta ficam fora do Realizado e entram apenas em Previsto; divisão por zero quando Orçado = `0` retorna `0%`.
   - **Saldo de contas:** corte **inclusivo (`>=`)** pela `initialBalanceDate` (lançamento anterior é ignorado; lançamento no mesmo dia entra); transferências atômicas movimentam origem e destino sem alterar receitas/despesas globais; lançamentos pendentes não alteram o saldo atual.
   - **Cartão de crédito:**
     - Compra no dia do fechamento (`purchaseDay >= closingDay`) vai para o próximo ciclo.
     - Combinação `dueDay > closingDay` (mesmo mês) e `dueDay <= closingDay` (mês seguinte), incluindo virada de ano (`Dez → Jan`).
     - Meses sem dia 29–31 (ex.: vencimento dia `31` em Jan → `31/01`, Fev não bissexto → `28/02`, Fev bissexto → `29/02`, Mar → `31/03` sem perder o dia-base).
     - Pagamento parcial e múltiplos pagamentos na mesma fatura (`Em aberto` → `Paga parcialmente` → `Paga`), preservando pendente no limite.
     - Limite disponível real descontando **todas as parcelas em aberto (atuais, atrasadas e futuras)** e liberando proporcionalmente a cada pagamento.
   - **Backup:** round-trip exportação → importação JSON preservando centavos inteiros, UUIDs e datas civis `"YYYY-MM-DD"`, substituição total em transação única, validação de integridade referencial, e rejeição de payload inválido/corrompido ou com `schemaVersion` mais nova que a do app.
3. **Casos de borda do Pós-MVP (quando implementados):**
   - **Investimentos:** aporte e resgate atômicos mantendo Patrimônio Total constante; aporte contabilizado no pilar _Investimentos e Dívidas_.
   - **Dívidas com juros:** Tabela Price (ajuste de centavos na última parcela para zerar saldo principal) e Acordo Fixo (nunca gerar saldo devedor negativo).
4. **Executar a suíte de testes:**
   - Comando: `npm run test` — **`[Pendente — será criado no scaffold do MVP]`**.
   - Enquanto o runner ainda não existir, valide a completude da matriz de cenários contra `docs/business-rules.md`.

## Critério de Saída

- Todos os cenários de borda aplicáveis ao escopo alterado estão cobertos por testes determinísticos (datas civis `"YYYY-MM-DD"`, sem dependência de fuso horário local ou relógio do sistema — injetar datas explicitamente).
- Todos os exemplos numéricos de `docs/business-rules.md` reproduzem o valor exato em centavos.
- Quando `npm run test` estiver ativo, a suíte passa 100% sem skips ou warnings.
