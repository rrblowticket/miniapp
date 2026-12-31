# GUIA DE OPERAÇÃO ADMINISTRATIVA — CENTRAL SPLIT PRO 3.0

## 1. Acesso ao Painel Administrativo (6 abas)

O Painel Administrativo (`/perfil` → **Painel Administrativo**) é protegido por verificação real no servidor (`/api/admin/access` e `/api/admin/technical-review`). Ocultar o botão no frontend é apenas conveniência visual; chamadas sem JWT válido retornam HTTP `401` ou `403`.

As 6 abas disponíveis são:
1. **Usuários** (listagem e papel por usuário);
2. **Licenças** (concessão/revogação manual por chave de produto);
3. **Compras** (pedidos Kiwify e status);
4. **Produtos** (configuração de `kiwify_product_id` e ofertas);
5. **Webhooks & Auditoria** (eventos recebidos e `audit_logs`);
6. **Revisão Técnica** (fila isolada no servidor com os 43 itens pendentes).

## 2. Gestão de Compradores, Produtos e Licenças (somente `admin`)

- **Chaves de licença suportadas:**
  - `instala_split_pro` (Plano Básico — Instala Split Pro em PDF);
  - `app_central_split_pro` (Plano Completo — Instala Split Pro + Diagnóstico 5.0 + App Central Split Pro);
  - `ferramentas_tecnico_moderno` (Order Bump — Ferramentas do Técnico Moderno, licença independente).
- **Concessão manual:** informe o e-mail exato do cliente, selecione a chave de licença desejada e preencha uma justificativa obrigatória (mínimo de 10 caracteres). Registra `source = 'manual_admin'` e evento `admin_manual_grant` em `audit_logs`.
- **Revogação manual:** revoga os entitlements ativos da licença selecionada para aquele e-mail com justificativa obrigatória, preservando histórico para auditoria.
- **Segregação de funções (SoD):** o endpoint `/api/admin/access` aceita **exclusivamente** usuários com papel `admin`.

## 3. Revisão Técnica de Conteúdo (SoD estrita)

- Os **43 registros pendentes** (7 fichas + 28 códigos + 8 instalações) residem exclusivamente em `server/data/pendingCatalog.ts` e só são servidos via `/api/admin/technical-review`.
- Fluxo oficial de 5 status: `Rascunho`, `Fonte documental identificada`, `Pendente de revisão`, `Aprovado`, `Arquivado`.
- **Regra estrita de aprovação:** somente um usuário autenticado com papel `specialist_reviewer` pode definir status `'Aprovado'`. Tentativas de aprovação por `admin` ou `client` são bloqueadas no servidor com HTTP `403`.
- Nenhum código ou automação pode conceder aprovação técnica artificial. O script `npm run audit-kb` falha automaticamente se algum registro de `src/data/` contiver conteúdo pendente ou aprovação artificial.

## 4. Rotação do Token do Webhook Kiwify

1. Copie o token atual para `KIWIFY_WEBHOOK_TOKEN_PREVIOUS` na Vercel.
2. Defina o novo token em `KIWIFY_WEBHOOK_TOKEN` e faça redeploy.
3. Atualize o token no painel da Kiwify.
4. Após pelo menos 24 horas (tempo para encerrar reenvios pendentes), remova `KIWIFY_WEBHOOK_TOKEN_PREVIOUS`.
