---
name: code-review
description: >-
  Realiza revisão técnica estruturada de alterações de código, PRs ou módulos antes
  de aprovar ou mesclar. Use quando o mantenedor pedir code review, auditoria de
  qualidade, revisão pré-PR ou verificação de aderência às regras financeiras,
  segurança, privacidade e acessibilidade.
---

# Code Review — PlannerFin

Use esta skill para revisar alterações com rigor técnico, evitando redundância com o que ESLint, Prettier e TypeScript já validam automaticamente.

## Passo a Passo

1. **Ler contexto e escopo:**
   - Identifique os arquivos alterados (`git status` / `git diff`).
   - Consulte `docs/business-rules.md` para qualquer trecho que envolva cálculos, datas, saldos, cartão, orçamento ou backup.
2. **Verificar correção e regras de negócio:**
   - Todo valor monetário usa centavos inteiros (`MoneyCents`), e resultados monetários derivados de percentuais/taxas passam pela função única de arredondamento (meio para cima, em valor absoluto)?
   - Datas de negócio usam formato civil `"YYYY-MM-DD"` sem fuso horário e IDs usam UUID?
   - Separação estrita entre **Caixa** e **Orçamento** preservada (sem dupla contagem de fatura)?
   - Transferências atômicas e corte inclusivo (`>=`) pela `initialBalanceDate` respeitados?
   - Regras de borda do cartão (fechamento `purchaseDay >= closingDay`, clamp 29–31 sem deriva, resto de centavos na 1ª parcela, pagamento parcial, limite com parcelas futuras) respeitadas?
   - Limites de camada mantidos (`src/domain/` puro)?
3. **Verificar testes:**
   - Alterações no domínio financeiro possuem testes cobrindo casos normais e casos de borda?
   - Há testes de regressão para bugs corrigidos?
4. **Verificar segurança e privacidade:**
   - Zero dados pessoais, e-mails reais, IDs externos, tokens, arquivos `.env`, chaves Android ou links `file:///`?
   - Importação de backup (JSON) valida schema e integridade referencial, rejeita `schemaVersion` mais nova que a do app, exige confirmação do usuário e substitui todos os dados em uma única transação?
   - Nenhum uso inseguro de HTML injetado (`dangerouslySetInnerHTML`) ou avaliação dinâmica de código?
5. **Verificar acessibilidade (`a11y`):**
   - Controles interativos usam elementos semânticos (`button`, `a`, `label`) e foco visível via teclado?
   - Campos de formulário e ícones sem texto possuem rótulos acessíveis (`aria-label` / `htmlFor`)?
   - Informações financeiras (positivo/negativo, status de fatura) não dependem apenas de cor?
6. **Classificar todos os achados por gravidade:**
   - **Crítico:** erro de cálculo financeiro, perda/corrupção de dados, vazamento de privacidade/segredo ou falha grave de segurança. Bloqueia merge.
   - **Alto:** bug funcional relevante, violação de regra de negócio, quebra de acessibilidade essencial ou ausência de teste em lógica financeira crítica. Bloqueia merge.
   - **Médio:** acoplamento indevido, caso de borda não coberto, problema moderado de UX/a11y ou dívida técnica localizada.
   - **Baixo:** melhoria pontual de legibilidade, nomenclatura ou documentação.

## Critério de Saída

- Relatório objetivo agrupado por gravidade (**Crítico → Alto → Médio → Baixo**), apontando arquivo, trecho afetado, impacto e correção sugerida.
- A revisão termina com um veredito explícito: **Aprovado**, **Aprovado com ressalvas (apenas Médio/Baixo)** ou **Alterações solicitadas (há achado Crítico/Alto)**.
- **Regra de merge:** o merge só é permitido com zero achados **Críticos** ou **Altos** em aberto.
