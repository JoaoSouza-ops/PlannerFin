# Política de Segurança

## Versões Suportadas

Durante a fase inicial (`0.x`), correções de segurança são aplicadas continuamente na branch `main`. Após o lançamento da v1.0.0, a versão `MINOR` mais recente receberá correções de segurança.

## Como Reportar uma Vulnerabilidade

**Não abra uma issue pública para falhas de segurança.**

1. Utilize o recurso **Private Vulnerability Reporting** na aba **Security → Advisories** do repositório no GitHub.
2. Inclua uma descrição objetiva da vulnerabilidade, impacto potencial, passos para reprodução e, se possível, sugestão de mitigação.
3. Você receberá uma confirmação inicial em até **7 dias corridos**, com atualização periódica até a correção e divulgação coordenada.

## Modelo de Segurança e Privacidade do Projeto

- **MVP v1.0 (Local-First):** todos os dados financeiros ficam exclusivamente no dispositivo do usuário (IndexedDB), sem envio a servidores externos.
- **Segredos e Credenciais:** chaves de assinatura Android (`*.keystore`, `*.jks`, `keystore.properties`, etc.) e arquivos `.env` são bloqueados pelo `.gitignore` e verificados automaticamente pelo script `npm run check:hygiene` e pelo CI.
- **Pós-MVP (Sincronização Opcional):** qualquer backend futuro deverá aplicar isolamento estrito por usuário via **Row Level Security (RLS)** e transporte exclusivamente sobre HTTPS/TLS.
