# GUIA DE OPERAÇÃO ADMINISTRATIVA — CENTRAL SPLIT PRO 3.0

## 1. Acesso ao Painel Administrativo

O Painel Administrativo (`/perfil` → **Painel Administrativo**) é protegido por verificação real no servidor (`/api/admin/access` e `/api/admin/technical-review`). Ocultar o botão no frontend é apenas conveniência visual; chamadas sem JWT válido de `admin` ou `specialist_reviewer` retornam HTTP `401` ou `403`.

## 2. Gestão de Compradores e Acessos

- **Visualizar compras e status:** exibe pedido Kiwify, e-mail, plano vinculado, status (`paid`, `refunded`, `chargedback`, etc.) e trilha de `audit_logs`.
- **Concessão manual:** informe o e-mail exato do cliente e uma justificativa obrigatória (mínimo de 10 caracteres). Registra `source = 'manual_admin'` e evento `admin_manual_grant` em `audit_logs`.
- **Revogação manual:** revoga todos os entitlements ativos `app_central_split_pro` daquele e-mail com justificativa obrigatória, preservando histórico para auditoria.

## 3. Revisão Técnica de Conteúdo

- Apenas usuários com perfil `admin` ou `specialist_reviewer` autenticado podem registrar decisões em `/api/admin/technical-review`.
- Nenhum código ou automação pode conceder `Aprovado por especialista` ou `APROVADO PARA PUBLICAÇÃO`.
- O script `npm run audit-kb` falha automaticamente se algum registro do código-fonte contiver aprovação artificial.

## 4. Rotação do Token do Webhook Kiwify

1. Copie o token atual para `KIWIFY_WEBHOOK_TOKEN_PREVIOUS` na Vercel.
2. Defina o novo token em `KIWIFY_WEBHOOK_TOKEN` e faça redeploy.
3. Atualize o token no painel da Kiwify.
4. Após pelo menos 24 horas (tempo para encerrar reenvios pendentes), remova `KIWIFY_WEBHOOK_TOKEN_PREVIOUS`.
