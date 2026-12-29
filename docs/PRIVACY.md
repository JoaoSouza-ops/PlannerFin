# Política de Privacidade — PlannerFin _(Rascunho)_

> **Status:** Rascunho inicial para o MVP v1.0 (offline-first). Este documento será revisado e publicado em URL pública antes da submissão à Google Play Store (seção _Data Safety_).

## 1. Modelo de Dados Local-First (MVP v1.0)

No MVP v1.0, o **PlannerFin** _(nome provisório)_ funciona **100% localmente no dispositivo do usuário** (armazenamento via IndexedDB no navegador ou no WebView Android):

- **Nenhum dado financeiro é enviado a servidores externos.**
- **Não há criação de conta obrigatória, rastreamento publicitário ou venda de dados.**
- **Sem telemetria oculta:** o aplicativo não coleta métricas comportamentais nem identificadores pessoais em segundo plano.

## 2. Dados Armazenados Localmente

Todos os registros inseridos pelo usuário ficam exclusivamente no dispositivo:

- Nome de exibição opcional (para saudação na interface).
- Contas bancárias (apenas nomes/apelidos e saldos informados manualmente — nunca senhas bancárias ou números reais de conta/cartão).
- Categorias, lançamentos, faturas de cartão e orçamentos.
- Preferências de idioma, moeda e tema visual.

## 3. Backup e Portabilidade

- O usuário tem controle total para exportar seus dados em arquivos **JSON** ou **CSV** e importá-los quando desejar.
- Arquivos de backup exportados ficam sob responsabilidade e controle exclusivos do usuário.

## 4. Exclusão de Dados

- O usuário pode limpar ou excluir seus dados a qualquer momento diretamente no aplicativo ou limpando o armazenamento local do navegador / desinstalando o aplicativo Android.

## 5. Sincronização Opcional em Nuvem (Pós-MVP v1.3+)

Quando a sincronização opcional em nuvem (ex.: Supabase) for disponibilizada em versão futura:

- Será **estritamente opcional (opt-in)** e controlada por autenticação explícita do usuário.
- Cada registro será isolado por usuário via **Row Level Security (RLS)** e trafegado exclusivamente sobre HTTPS/TLS.
- Esta política será atualizada antes da ativação do recurso, detalhando retenção, provedor de infraestrutura e mecanismo de exclusão definitiva de conta.

## 6. Contato

Para dúvidas sobre privacidade ou relato de incidentes de segurança, consulte [`SECURITY.md`](../SECURITY.md).
