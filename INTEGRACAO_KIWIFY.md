# INTEGRAÇÃO OFICIAL KIWIFY — CENTRAL SPLIT PRO 3.0

## 1. Contrato Oficial Validado

Baseado na documentação oficial consultada (`https://docs.kiwify.com.br/api-reference/webhooks/receiving`):

- **Endpoint:** `POST /api/webhooks/kiwify`
- **Corpo:** JSON bruto (`Content-Type: application/json`), lido sem parse prévio (`bodyParser: false`).
- **Autenticação:** query string `?signature=<hmac-sha1-hex>`, calculada via `HMAC-SHA1(chave = token, mensagem = bytes crus do body)` em hexadecimal minúsculo (40 caracteres) e comparada em tempo constante (`crypto.timingSafeEqual`).
- **Rotação de token:** suporta `KIWIFY_WEBHOOK_TOKEN` e `KIWIFY_WEBHOOK_TOKEN_PREVIOUS`.
- **Reenvio/Idempotência:** chave `order_id:webhook_event_type` (ou `subscription_id:webhook_event_type`). Eventos duplicados retornam `200 OK` (`duplicate: true`).
- **Chargeback em assinaturas:** conforme alerta oficial da Kiwify, no evento `chargeback`, o campo `Subscription.customer_access` não é zerado. Nossa implementação revoga explicitamente pelo evento `chargeback` (e também por `order_refunded`).
- **Eventos fora de ordem:** se um pedido já estiver `refunded` ou `chargedback`, um `order_approved` tardio é ignorado e **não** reativa o acesso.

## 2. Mapeamento de Produtos e Ofertas (A Preencher)

Os IDs reais ainda **não foram fornecidos** e não foram inventados. Configure-os na Vercel ou na tabela `public.products`/`public.offers`:

| Variável de ambiente | Finalidade | Libera App? |
| --- | --- | --- |
| `KIWIFY_COMPLETE_PRODUCT_IDS` | ID(s) do Plano Completo (Instala + Diagnóstico 5.0 + App) | **Sim** (`app_central_split_pro`) |
| `KIWIFY_COMPLETE_OFFER_IDS` | ID(s) de oferta do Plano Completo | **Sim** (`app_central_split_pro`) |
| `KIWIFY_BASIC_PRODUCT_IDS` | ID(s) do Plano Básico (Instala Split Pro PDF) | **Não** (`instala_split_pro`) |
| `KIWIFY_BASIC_OFFER_IDS` | ID(s) de oferta do Plano Básico | **Não** (`instala_split_pro`) |
| `KIWIFY_ORDER_BUMP_PRODUCT_IDS` | ID(s) do Order Bump (Ferramentas do Técnico Moderno) | **Não** (`ferramentas_tecnico_moderno`) |

## 3. Eventos a Ativar no Painel Kiwify

Em **Apps → Webhooks → Criar webhook**:
1. URL: `https://<seu-dominio>/api/webhooks/kiwify`
2. Token: gere uma string longa e aleatória e salve em `KIWIFY_WEBHOOK_TOKEN` na Vercel.
3. Gatilhos recomendados:
   - `compra_aprovada` (`order_approved`)
   - `compra_reembolsada` (`order_refunded`)
   - `chargeback` (`chargeback`)
   - `compra_recusada` (`order_rejected`)
   - `pix_gerado` (`pix_created`)
   - `boleto_gerado` (`billet_created`)
   - `subscription_canceled`, `subscription_late`, `subscription_renewed` (caso use assinatura)

## 4. Testes Oficiais

A Kiwify não possui ambiente sandbox para API/webhooks. Para validar ponta a ponta após configurar as variáveis:
1. Utilize o botão **Testar Webhook** no painel da Kiwify.
2. Confira os logs de entrega (resposta `200 OK`) e verifique o registro na tabela `public.webhook_events`.
3. Nenhuma compra real foi executada neste desenvolvimento; todos os 10 cenários foram validados com fixtures isoladas em `server/__tests__/kiwify-webhook.test.ts`, incluindo o vetor oficial HMAC-SHA1 da documentação Kiwify.
