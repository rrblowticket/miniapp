# CHECKLIST DE PUBLICAÇÃO COMERCIAL — CENTRAL SPLIT PRO 3.0

> **Status atual:** **NÃO LIBERADO PARA PRODUÇÃO COMERCIAL.**  
> A branch `main` (`dbeb76f`) permanece intacta em produção (`https://miniapp-vert-eight.vercel.app/`).

## Bloqueios Obrigatórios Antes de Publicar / Vender

- [ ] **Supabase configurado:** projeto criado, migrations v2/v3/v3.1 aplicadas, confirmação de e-mail ativada, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`), `SUPABASE_URL` e `SUPABASE_SECRET_KEY` (`sb_secret_...`) definidas na Vercel.
- [ ] **Kiwify configurada:** produtos/ofertas reais criados, IDs preenchidos em `KIWIFY_COMPLETE_PRODUCT_IDS`, `KIWIFY_COMPLETE_OFFER_IDS`, `KIWIFY_BASIC_PRODUCT_IDS` e `KIWIFY_WEBHOOK_TOKEN` longa e aleatória definida na Vercel.
- [ ] **Webhook validado na Kiwify:** botão "Testar Webhook" retornando `200 OK` e gravando em `public.webhook_events`.
- [ ] **Revisão técnica humana:** aprovação real por especialista autenticado (CREA/CFT) dos itens pendentes em `PENDENCIAS_REVISAO_TECNICA.md`.
- [ ] **Administrador definido:** e-mail do proprietário promovido para `role = 'admin'` em `public.profiles`.
- [ ] **Termos de Uso e Política de Privacidade (LGPD):** revisados e vinculados na tela de login / página de vendas.
- [ ] **Autorização expressa do proprietário:** somente após os itens acima aprovar merge de `feat/central-split-pro-3.0` na `main`.
- [ ] **Validação pós-deploy:** testar login OTP, compra teste/reembolso controlado na Kiwify e limpeza de cache no logout.
