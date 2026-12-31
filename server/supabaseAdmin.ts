import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { buildEnvProductMappings } from './kiwifyWebhook.ts';
import type {
  AuditLogRecord,
  CommerceRepository,
  EntitlementRecord,
  ProductMapping,
  PurchaseRecord,
  ServerUserRole,
  TechnicalReviewRecord,
  WebhookEventRecord,
} from './types.ts';

export function createSupabaseServiceClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey || !url.startsWith('https://')) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function verifyBearerUser(
  client: SupabaseClient,
  authorizationHeader: string | undefined
): Promise<{ id: string; email: string; emailVerified: boolean } | null> {
  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authorizationHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user || !data.user.email) {
    return null;
  }
  return {
    id: data.user.id,
    email: data.user.email.toLowerCase(),
    emailVerified: Boolean(data.user.email_confirmed_at),
  };
}

export class SupabaseCommerceRepository implements CommerceRepository {
  private readonly client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  async getProductMappings(): Promise<ProductMapping[]> {
    const envMappings = buildEnvProductMappings();
    const { data: products } = await this.client.from('products').select('*').eq('active', true);
    const { data: offers } = await this.client.from('offers').select('*').eq('active', true);
    if (!products || products.length === 0) return envMappings;

    return products.map((p: Record<string, unknown>) => {
      const envMatch = envMappings.find((m) => m.slug === p.slug);
      const dbOfferIds = (offers ?? [])
        .filter((o: Record<string, unknown>) => o.product_id === p.id && o.kiwify_offer_id)
        .map((o: Record<string, unknown>) => String(o.kiwify_offer_id));
      const dbProdId = p.kiwify_product_id ? [String(p.kiwify_product_id)] : [];

      return {
        slug: String(p.slug),
        name: String(p.name),
        planType: p.plan_type as ProductMapping['planType'],
        grantsAppAccess: Boolean(p.grants_app_access),
        entitlementKey: String(p.entitlement_key),
        kiwifyProductIds: Array.from(new Set([...dbProdId, ...(envMatch?.kiwifyProductIds ?? [])])),
        kiwifyOfferIds: Array.from(new Set([...dbOfferIds, ...(envMatch?.kiwifyOfferIds ?? [])])),
      };
    });
  }

  async findWebhookEventByKey(idempotencyKey: string): Promise<WebhookEventRecord | null> {
    const { data } = await this.client
      .from('webhook_events')
      .select('*')
      .eq('idempotency_key', idempotencyKey)
      .maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      provider: 'kiwify',
      idempotencyKey: data.idempotency_key,
      eventType: data.event_type,
      orderId: data.order_id,
      subscriptionId: data.subscription_id,
      buyerEmailHash: data.buyer_email_hash,
      outcome: data.outcome,
      errorMessage: data.error_message,
      sanitizedPayload: data.sanitized_payload ?? {},
      receivedAt: data.received_at,
    };
  }

  async saveWebhookEvent(
    event: Omit<WebhookEventRecord, 'id' | 'receivedAt'>
  ): Promise<WebhookEventRecord> {
    const { data, error } = await this.client
      .from('webhook_events')
      .insert({
        provider: event.provider,
        idempotency_key: event.idempotencyKey,
        event_type: event.eventType,
        order_id: event.orderId ?? null,
        subscription_id: event.subscriptionId ?? null,
        buyer_email_hash: event.buyerEmailHash ?? null,
        outcome: event.outcome,
        error_message: event.errorMessage ?? null,
        sanitized_payload: event.sanitizedPayload,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message ?? 'Erro ao salvar webhook_event.');
    return {
      id: data.id,
      provider: 'kiwify',
      idempotencyKey: data.idempotency_key,
      eventType: data.event_type,
      orderId: data.order_id,
      subscriptionId: data.subscription_id,
      buyerEmailHash: data.buyer_email_hash,
      outcome: data.outcome,
      errorMessage: data.error_message,
      sanitizedPayload: data.sanitized_payload ?? {},
      receivedAt: data.received_at,
    };
  }

  private mapPurchase(row: Record<string, unknown>): PurchaseRecord {
    return {
      id: String(row.id),
      provider: 'kiwify',
      providerOrderId: String(row.provider_order_id),
      providerSubscriptionId: (row.provider_subscription_id as string | null) ?? null,
      buyerEmail: String(row.buyer_email),
      userId: (row.user_id as string | null) ?? null,
      providerProductId: (row.provider_product_id as string | null) ?? null,
      providerOfferId: (row.provider_offer_id as string | null) ?? null,
      status: row.status as PurchaseRecord['status'],
      purchasedAt: String(row.purchased_at),
      updatedAt: String(row.updated_at),
    };
  }

  async findPurchaseByOrderId(orderId: string): Promise<PurchaseRecord | null> {
    const { data } = await this.client
      .from('purchases')
      .select('*')
      .eq('provider', 'kiwify')
      .eq('provider_order_id', orderId)
      .maybeSingle();
    return data ? this.mapPurchase(data) : null;
  }

  async upsertPurchase(purchase: Omit<PurchaseRecord, 'id' | 'updatedAt'>): Promise<PurchaseRecord> {
    const { data: prod } = purchase.productSlug
      ? await this.client.from('products').select('id').eq('slug', purchase.productSlug).maybeSingle()
      : { data: null };

    const { data, error } = await this.client
      .from('purchases')
      .upsert(
        {
          provider: purchase.provider,
          provider_order_id: purchase.providerOrderId,
          provider_subscription_id: purchase.providerSubscriptionId ?? null,
          buyer_email: purchase.buyerEmail.toLowerCase(),
          user_id: purchase.userId ?? null,
          product_id: prod?.id ?? null,
          provider_product_id: purchase.providerProductId ?? null,
          provider_offer_id: purchase.providerOfferId ?? null,
          status: purchase.status,
          purchased_at: purchase.purchasedAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'provider,provider_order_id' }
      )
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message ?? 'Erro ao salvar compra.');
    return this.mapPurchase(data);
  }

  async listPurchasesByEmail(email: string): Promise<PurchaseRecord[]> {
    const { data } = await this.client
      .from('purchases')
      .select('*')
      .ilike('buyer_email', email.trim())
      .order('purchased_at', { ascending: false });
    return (data ?? []).map((r) => this.mapPurchase(r));
  }

  async listAllPurchases(): Promise<PurchaseRecord[]> {
    const { data } = await this.client
      .from('purchases')
      .select('*')
      .order('purchased_at', { ascending: false })
      .limit(200);
    return (data ?? []).map((r) => this.mapPurchase(r));
  }

  async findUserProfileByEmail(email: string) {
    const { data } = await this.client
      .from('profiles')
      .select('id, email, role, email_verified')
      .ilike('email', email.trim())
      .maybeSingle();
    if (!data) return null;
    return {
      id: String(data.id),
      email: String(data.email),
      role: data.role as ServerUserRole,
      emailVerified: Boolean(data.email_verified),
    };
  }

  async findUserProfileById(userId: string) {
    const { data } = await this.client
      .from('profiles')
      .select('id, email, role, email_verified')
      .eq('id', userId)
      .maybeSingle();
    if (!data) return null;
    return {
      id: String(data.id),
      email: String(data.email ?? ''),
      role: data.role as ServerUserRole,
      emailVerified: Boolean(data.email_verified),
    };
  }

  private mapEntitlement(row: Record<string, unknown>): EntitlementRecord {
    return {
      id: String(row.id),
      userId: (row.user_id as string | null) ?? null,
      buyerEmail: String(row.buyer_email ?? ''),
      purchaseId: (row.purchase_id as string | null) ?? null,
      entitlementKey: String(row.entitlement_key ?? row.product_code ?? ''),
      status: row.status as EntitlementRecord['status'],
      source: (row.source as EntitlementRecord['source']) ?? 'webhook',
      reason: (row.reason as string | null) ?? null,
      grantedAt: String(row.granted_at),
      revokedAt: (row.revoked_at as string | null) ?? null,
      updatedBy: (row.updated_by as string | null) ?? null,
    };
  }

  async listEntitlementsByEmail(email: string): Promise<EntitlementRecord[]> {
    const { data } = await this.client
      .from('entitlements')
      .select('*')
      .ilike('buyer_email', email.trim())
      .order('granted_at', { ascending: false });
    return (data ?? []).map((r) => this.mapEntitlement(r));
  }

  async listEntitlementsByPurchaseId(purchaseId: string): Promise<EntitlementRecord[]> {
    const { data } = await this.client
      .from('entitlements')
      .select('*')
      .eq('purchase_id', purchaseId);
    return (data ?? []).map((r) => this.mapEntitlement(r));
  }

  async listAllEntitlements(): Promise<EntitlementRecord[]> {
    const { data } = await this.client
      .from('entitlements')
      .select('*')
      .order('granted_at', { ascending: false })
      .limit(200);
    return (data ?? []).map((r) => this.mapEntitlement(r));
  }

  async createEntitlement(ent: Omit<EntitlementRecord, 'id' | 'grantedAt'>): Promise<EntitlementRecord> {
    const { data, error } = await this.client
      .from('entitlements')
      .insert({
        user_id: ent.userId ?? null,
        buyer_email: ent.buyerEmail.toLowerCase(),
        purchase_id: ent.purchaseId ?? null,
        product_code: ent.entitlementKey,
        entitlement_key: ent.entitlementKey,
        provider: 'kiwify',
        status: ent.status,
        source: ent.source,
        reason: ent.reason ?? null,
        updated_by: ent.updatedBy ?? null,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message ?? 'Erro ao criar entitlement.');
    return this.mapEntitlement(data);
  }

  async updateEntitlementStatus(
    id: string,
    status: EntitlementRecord['status'],
    meta: { revokedAt?: string | null; reason?: string; updatedBy?: string | null }
  ): Promise<EntitlementRecord> {
    const { data, error } = await this.client
      .from('entitlements')
      .update({
        status,
        revoked_at: meta.revokedAt ?? null,
        reason: meta.reason ?? null,
        updated_by: meta.updatedBy ?? null,
      })
      .eq('id', id)
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message ?? 'Erro ao atualizar entitlement.');
    return this.mapEntitlement(data);
  }

  async listWebhookEvents(limit = 50): Promise<WebhookEventRecord[]> {
    const { data } = await this.client
      .from('webhook_events')
      .select('*')
      .order('received_at', { ascending: false })
      .limit(limit);
    return (data ?? []).map((r) => ({
      id: r.id,
      provider: 'kiwify',
      idempotencyKey: r.idempotency_key,
      eventType: r.event_type,
      orderId: r.order_id,
      subscriptionId: r.subscription_id,
      buyerEmailHash: r.buyer_email_hash,
      outcome: r.outcome,
      errorMessage: r.error_message,
      sanitizedPayload: r.sanitized_payload ?? {},
      receivedAt: r.received_at,
    }));
  }

  async listAuditLogs(limit = 50): Promise<AuditLogRecord[]> {
    const { data } = await this.client
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    return (data ?? []).map((r) => ({
      id: r.id,
      actorId: r.actor_id,
      action: r.action,
      entityType: r.entity_type,
      entityId: r.entity_id,
      payload: r.payload ?? {},
      createdAt: r.created_at,
    }));
  }

  async appendAuditLog(log: Omit<AuditLogRecord, 'id' | 'createdAt'>): Promise<AuditLogRecord> {
    const { data, error } = await this.client
      .from('audit_logs')
      .insert({
        actor_id: log.actorId ?? null,
        action: log.action,
        entity_type: log.entityType,
        entity_id: log.entityId ?? null,
        payload: log.payload,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message ?? 'Erro ao gravar audit_log.');
    return {
      id: data.id,
      actorId: data.actor_id,
      action: data.action,
      entityType: data.entity_type,
      entityId: data.entity_id,
      payload: data.payload ?? {},
      createdAt: data.created_at,
    };
  }

  async saveTechnicalReview(
    rec: Omit<TechnicalReviewRecord, 'id' | 'createdAt'>
  ): Promise<TechnicalReviewRecord> {
    const { data, error } = await this.client
      .from('technical_review_records')
      .insert({
        entity_type: rec.entityType,
        entity_id: rec.entityId,
        previous_status: rec.previousStatus ?? null,
        new_status: rec.newStatus,
        reviewer_id: rec.reviewerId,
        justification: rec.justification,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message ?? 'Erro ao salvar revisão técnica.');
    return {
      id: data.id,
      entityType: data.entity_type,
      entityId: data.entity_id,
      previousStatus: data.previous_status,
      newStatus: data.new_status,
      reviewerId: data.reviewer_id,
      justification: data.justification,
      createdAt: data.created_at,
    };
  }

  async listTechnicalReviews(limit = 50): Promise<TechnicalReviewRecord[]> {
    const { data } = await this.client
      .from('technical_review_records')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    return (data ?? []).map((r) => ({
      id: r.id,
      entityType: r.entity_type,
      entityId: r.entity_id,
      previousStatus: r.previous_status,
      newStatus: r.new_status,
      reviewerId: r.reviewer_id,
      justification: r.justification,
      createdAt: r.created_at,
    }));
  }
}
