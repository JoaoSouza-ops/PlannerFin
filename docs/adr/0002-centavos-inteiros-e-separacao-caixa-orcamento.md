---
status: 'accepted'
date: 2026-12-28
decision-makers: [maintainer]
---

# Dinheiro em centavos inteiros e separação entre Caixa e Orçamento

## Contexto e Problema

Aplicativos financeiros em JavaScript sofrem erros de arredondamento ao usar ponto flutuante binário (`0.1 + 0.2 !== 0.3`). Além disso, misturar pagamento de fatura de cartão com compras por categoria gera dupla contagem ou distorção na sobra e no percentual de atingimento do orçamento.

## Opções Consideradas

- Armazenar valores como centavos inteiros (`MoneyCents`) e separar estritamente indicadores de Caixa vs. Orçamento
- Usar bibliotecas de decimal arbitrário (Decimal.js) mantendo métricas unificadas
- Usar `number` em reais com arredondamento por exibição

## Decisão

Opção escolhida: "Armazenar valores como centavos inteiros (`MoneyCents`) e separar estritamente indicadores de Caixa vs. Orçamento", porque:

- Aritmética inteira em centavos é exata, rápida, serializável em JSON/IndexedDB sem dependências extras e determinística na divisão de parcelas (resto na 1ª parcela).
- Separar **Caixa** (fluxo real nas contas, incluindo pagamento de fatura) de **Orçamento** (despesas pagas sem fatura/transferência + compras no cartão por categoria) elimina dupla contagem e garante precisão na Sobra e no `% de atingimento`.
- Complementarmente, o limite disponível do cartão desconta todas as parcelas futuras em aberto e o saldo de contas aplica corte inclusivo (`>=`) pela data do saldo inicial.

### Consequências

- Bom, porque garante zero perda de centavos e consistência contábil verificável por testes unitários.
- Ruim, porque exige disciplina de conversão na borda de entrada/exibição da UI (`Intl.NumberFormat`).

## Confirmação

Verificado pela especificação em `docs/business-rules.md`, pela skill `.agents/skills/testing/SKILL.md` e pelos testes unitários do motor financeiro em `src/domain/` (pendentes até o scaffold do MVP).
