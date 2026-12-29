---
name: release-deploy
description: >-
  Prepara e valida uma nova versão (SemVer), changelog, checklist de build Web PWA e
  Android Play Store e procedimento de rollback. Use quando o mantenedor pedir para
  preparar uma release, atualizar versão, gerar changelog ou publicar o aplicativo.
  Nunca publicar sem aprovação explícita do mantenedor.
---

# Release e Deploy — PlannerFin

> **TRAVA OBRIGATÓRIA:** Nunca criar tag Git, fazer `git push`, publicar release no GitHub, fazer deploy em produção ou enviar `.aab` para a Google Play Store sem **aprovação explícita do mantenedor** após revisão do checklist.

## Passo a Passo

1. **Definir versão (SemVer `MAJOR.MINOR.PATCH`):**
   - `PATCH`: correções de bug e ajustes retrocompatíveis.
   - `MINOR`: novas funcionalidades retrocompatíveis (ex.: módulos do roadmap).
   - `MAJOR`: mudanças incompatíveis em formato de backup, schema ou arquitetura pública.
   - Enquanto estiver em pré-lançamento, usar `0.x.y`; `0.1.0` é a próxima versão (ainda não lançada) e o MVP estável inicia em `1.0.0`.
2. **Atualizar metadados e Changelog:**
   - Atualizar `version` em `package.json` (e `versionCode`/`versionName` no Android quando o módulo Capacitor existir).
   - Mover itens de `[Unreleased]` para a nova versão com data `YYYY-MM-DD` em `CHANGELOG.md` (formato Keep a Changelog).
3. **Executar verificações obrigatórias antes da release:**
   - `npm run check:hygiene` (zero `file:///`, caminhos locais de usuário, `.env` ou chaves Android, inclusive em `android/` exceto saídas de build).
   - `npm run format:check` e `npm run lint`.
   - `npm run typecheck` — `[Pendente — scaffold do MVP]`.
   - `npm run test` — `[Pendente — scaffold do MVP]`.
   - `npm run build` — `[Pendente — scaffold do MVP]`.
4. **Checklist específico por plataforma:**
   - **Web / PWA:** validar manifesto, ícones, funcionamento offline e ausência de erros no console.
   - **Android / Play Store (pós-MVP):** validar build `.aab` assinado localmente (nunca commitar keystore), incremento de `versionCode`, `docs/PRIVACY.md` atualizado com a seção Data Safety e teste em faixa de teste interno antes de produção.
5. **Preparar plano de rollback (sem downgrade de schema):**
   - **Regra geral de schema:** **não há downgrade de schema**; qualquer reversão de comportamento após mudança de schema deve ser publicada como uma **nova versão corretiva** (`PATCH`).
   - **Web:** quando não houver mudança de schema, reverter o deploy para o commit/artefato da tag anterior estável; se houver mudança de schema, publicar nova versão corretiva.
   - **Git/Release:** manter tag com erro marcada como pre-release/deprecated e publicar patch corretivo (nunca reescrever histórico publicado em `main`).
   - **Android (Play Store):** interromper rollout gradual e promover nova versão `PATCH` com `versionCode` maior (Play Store não permite downgrade de `versionCode`).
   - **Dados locais:** garantir que backups JSON da versão anterior continuem importáveis (e backups de versão mais nova sejam rejeitados com segurança).
6. **Solicitar aprovação explícita do mantenedor:**
   - Apresentar ao mantenedor: número da versão, resumo do `CHANGELOG.md`, resultado de todas as checagens e plano de rollback.
   - **Parar e aguardar confirmação explícita do mantenedor** antes de executar qualquer ação de push, tag, deploy ou publicação.

## Critério de Saída

- Versão, `CHANGELOG.md`, validações e plano de rollback revisados e registrados.
- Nenhuma ação de push, tag, deploy ou publicação executada sem aprovação explícita do mantenedor.
