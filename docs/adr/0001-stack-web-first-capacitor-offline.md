---
status: 'accepted'
date: 2026-12-28
decision-makers: [maintainer]
---

# Stack Web-first (React/Vite PWA) + Capacitor Android e persistência offline-first

## Contexto e Problema

O aplicativo de planejamento financeiro precisa funcionar bem na Web e ser distribuível na Google Play Store, ser acessível para contribuição open-source no GitHub e mantido de forma sustentável por uma pessoa, sem custos obrigatórios de infraestrutura no MVP.

## Opções Consideradas

- React 19 + Vite + TypeScript (PWA) + Capacitor Android + Dexie.js offline-first (com sync Supabase pós-MVP)
- Next.js com exportação estática + Capacitor
- React Native + Expo Web
- Flutter (Web + Android)

## Decisão

Opção escolhida: "React 19 + Vite + TypeScript (PWA) + Capacitor Android + Dexie.js offline-first", porque:

- Alinha-se à familiaridade com TypeScript/React e Android/Kotlin.
- Vite gera bundle estático puro sem dependência de SSR, ideal para rodar offline no navegador (PWA) e empacotado dentro do Capacitor Android.
- Dexie.js (IndexedDB) permite uso imediato sem login obrigatório e custo zero de servidor no MVP, preservando caminho limpo para sincronização opcional em nuvem (Supabase) no pós-MVP.

### Consequências

- Bom, porque mantém base única de código para Web e Android, builds rápidos e baixa barreira de entrada para contribuidores no GitHub.
- Bom, porque respeita a privacidade local-first do usuário desde a v1.0.
- Ruim, porque recursos nativos Android avançados exigem plugins Capacitor ou ajustes pontuais no projeto Gradle/Kotlin.

## Confirmação

Verificado pela estrutura de diretórios do repositório, configuração do `package.json`, regras de fronteira de camadas no `eslint.config.mjs` e builds automatizados no CI.
