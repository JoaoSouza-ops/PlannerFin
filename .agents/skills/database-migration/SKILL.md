---
name: database-migration
description: >-
  Conduz alterações seguras de schema de dados no PlannerFin, cobrindo IndexedDB/Dexie
  e compatibilidade de backup JSON no MVP, além de migrações SQL e testes de Row Level
  Security (RLS) no Supabase no pós-MVP. Use sempre que adicionar, alterar ou remover
  tabelas, colunas, índices ou políticas de acesso.
---

# Migração de Banco de Dados — PlannerFin

Use esta skill para evoluir o modelo de dados sem perda de registros do usuário e mantendo compatibilidade entre versões.

## Escopo por Fase

- **MVP (v1.0):** Banco local **IndexedDB (Dexie.js)** + schema versionado de **Backup JSON**.
- **Pós-MVP (v1.3+ — Supabase/PostgreSQL):** Migrações SQL versionadas e **Row Level Security (RLS)**. _Não implementar tabelas ou dependências Supabase durante o MVP._

## Passo a Passo — MVP (Dexie.js + Backup JSON)

1. **Planejar mudança compatível:**
   - Nunca alterar a definição de uma versão já publicada do Dexie; crie uma nova versão incremental (`db.version(N + 1).stores(...).upgrade(...)`).
   - Usar **UUIDs** como identificadores de todas as entidades e datas civis `"YYYY-MM-DD"` sem fuso horário.
   - Preferir adições não destrutivas (campos opcionais ou com valor padrão determinístico no `upgrade`).
   - Exigir aprovação explícita do mantenedor antes de qualquer migração que remova dados ou quebre importação de backups antigos.
2. **Garantir compatibilidade de Backup JSON e restauração segura:**
   - Incrementar `schemaVersion` do backup apenas quando houver mudança estrutural.
   - Implementar função pura de migração de payload (`vOld -> vCurrent`) validada com Zod antes da gravação.
   - Rejeitar backups com `schemaVersion` mais nova que a suportada pelo aplicativo.
   - Validar integridade referencial de todas as referências (ex.: `accountId`, `categoryId`, `cardId`) antes de gravar.
   - Restaurar backup **substituindo todos os dados** existentes, somente após confirmação explícita do usuário, em uma **única transação** atômica.
3. **Testar migração:**
   - Criar teste cobrindo upgrade a partir de dados simulados da versão anterior (preservando valores em `MoneyCents`, UUIDs, datas `"YYYY-MM-DD"` e relacionamentos).
   - Comando de teste: `npm run test` — `[Pendente — scaffold do MVP]`.
4. **Plano de contingência (sem downgrade de schema):**
   - **Não há downgrade de schema** no IndexedDB/Dexie: em caso de problema após uma migração publicada, o rollback é feito publicando uma **nova versão corretiva** (`N + 2`), nunca revertendo para um schema anterior.
   - Recomendar exportação de backup JSON antes de upgrades críticos e garantir transação única atômica na restauração.

## Passo a Passo — Pós-MVP (v1.3+ — Supabase / PostgreSQL e RLS)

> **Pós-MVP:** Aplicar somente quando a sincronização em nuvem opcional for iniciada.

1. **Criar migração SQL versionada:**
   - Adicionar arquivo sequencial em `supabase/migrations/<timestamp>_<description>.sql`.
   - Usar padrão expand-and-contract para evitar downtime (adicionar coluna nullable → backfill → constraint).
2. **Habilitar e testar Row Level Security (RLS) em TODA tabela com dados do usuário:**
   - Ativar `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` e `FORCE ROW LEVEL SECURITY;`.
   - Criar políticas explícitas de `SELECT`, `INSERT`, `UPDATE` e `DELETE` vinculadas a `auth.uid() = user_id`.
   - Escrever testes automatizados comprovando que:
     - Usuário A lê/escreve apenas seus próprios registros.
     - Usuário B recebe conjunto vazio / erro de permissão ao tentar ler, alterar ou excluir registros do Usuário A.
     - Acesso anônimo (`anon`) é bloqueado em todas as tabelas financeiras.
3. **Plano corretivo e aprovação:**
   - **Não há downgrade de schema em produção:** documentar plano de correção via nova migração corretiva (forward-fix) e exigir aprovação explícita do mantenedor antes de aplicar qualquer migração em produção.

## Critério de Saída

- Migração versionada, idempotente e sem perda de dados.
- Compatibilidade com backups JSON anteriores verificada por teste.
- _(Pós-MVP)_ Todas as tabelas de usuário possuem RLS ativo e testes de isolamento entre usuários passando 100%.
