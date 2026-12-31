export type ServerUserRole =
  | 'admin'
  | 'specialist_reviewer'
  | 'content_editor'
  | 'customer'
  | 'visitor';

export type AccessState =
  | 'active'
  | 'basic_plan_only'
  | 'pending_purchase'
  | 'revoked';

export interface ProductMapping {
  slug: string;
  name: string;
  planType: 'basic_pdf' | 'complete_app' | 'order_bump';
  grantsAppAccess: boolean;
  entitlementKey: string;
  kiwifyProductIds: string[];
  kiwifyOfferIds: string[];
}

export interface PurchaseRecord {
  id: string;
  provider: 'kiwify';
  providerOrderId: string;
  providerSubscriptionId?: string | null;
  buyerEmail: string;
  userId?: string | null;
  productSlug?: string | null;
  productName?: string | null;
  providerProductId?: string | null;
  providerOfferId?: string | null;
  status: 'pending' | 'paid' | 'refused' | 'refunded' | 'chargedback' | 'canceled' | 'late';
  purchasedAt: string;
  updatedAt: string;
}

export interface EntitlementRecord {
  id: string;
  userId?: string | null;
  buyerEmail: string;
  purchaseId?: string | null;
  entitlementKey: string;
  status: 'active' | 'refunded' | 'chargeback' | 'revoked' | 'expired';
  source: 'webhook' | 'manual_admin';
  reason?: string | null;
  grantedAt: string;
  revokedAt?: string | null;
  updatedBy?: string | null;
}

export interface WebhookEventRecord {
  id: string;
  provider: 'kiwify';
  idempotencyKey: string;
  eventType: string;
  orderId?: string | null;
  subscriptionId?: string | null;
  buyerEmailHash?: string | null;
  outcome: 'processed' | 'duplicate' | 'ignored' | 'unmapped_offer' | 'error';
  errorMessage?: string | null;
  sanitizedPayload: Record<string, unknown>;
  receivedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface TechnicalReviewRecord {
  id: string;
  entityType: 'installation' | 'card' | 'error_code';
  entityId: string;
  previousStatus?: string | null;
  newStatus: string;
  reviewerId: string;
  justification: string;
  createdAt: string;
}

export interface UserAccessSummary {
  userId: string;
  email: string;
  emailVerified: boolean;
  role: ServerUserRole;
  accessState: AccessState;
  hasAppAccess: boolean;
  activeEntitlements: string[];
  purchasesCount: number;
  lastPurchaseStatus?: PurchaseRecord['status'] | null;
  reason?: string;
}

export interface CommerceRepository {
  getProductMappings(): Promise<ProductMapping[]>;
  findWebhookEventByKey(idempotencyKey: string): Promise<WebhookEventRecord | null>;
  saveWebhookEvent(event: Omit<WebhookEventRecord, 'id' | 'receivedAt'>): Promise<WebhookEventRecord>;
  findPurchaseByOrderId(orderId: string): Promise<PurchaseRecord | null>;
  upsertPurchase(purchase: Omit<PurchaseRecord, 'id' | 'updatedAt'>): Promise<PurchaseRecord>;
  listPurchasesByEmail(email: string): Promise<PurchaseRecord[]>;
  listAllPurchases(): Promise<PurchaseRecord[]>;
  findUserProfileByEmail(email: string): Promise<{ id: string; email: string; role: ServerUserRole; emailVerified: boolean } | null>;
  findUserProfileById(userId: string): Promise<{ id: string; email: string; role: ServerUserRole; emailVerified: boolean } | null>;
  listEntitlementsByEmail(email: string): Promise<EntitlementRecord[]>;
  listEntitlementsByPurchaseId(purchaseId: string): Promise<EntitlementRecord[]>;
  listAllEntitlements(): Promise<EntitlementRecord[]>;
  createEntitlement(ent: Omit<EntitlementRecord, 'id' | 'grantedAt'>): Promise<EntitlementRecord>;
  updateEntitlementStatus(
    id: string,
    status: EntitlementRecord['status'],
    meta: { revokedAt?: string | null; reason?: string; updatedBy?: string | null }
  ): Promise<EntitlementRecord>;
  listWebhookEvents(limit?: number): Promise<WebhookEventRecord[]>;
  listAuditLogs(limit?: number): Promise<AuditLogRecord[]>;
  appendAuditLog(log: Omit<AuditLogRecord, 'id' | 'createdAt'>): Promise<AuditLogRecord>;
  saveTechnicalReview(rec: Omit<TechnicalReviewRecord, 'id' | 'createdAt'>): Promise<TechnicalReviewRecord>;
  listTechnicalReviews(limit?: number): Promise<TechnicalReviewRecord[]>;
}

/**
 * Repositório em memória usado exclusivamente em testes automatizados isolados.
 */
export class InMemoryCommerceRepository implements CommerceRepository {
  public productMappings: ProductMapping[];
  public profiles = new Map<string, { id: string; email: string; role: ServerUserRole; emailVerified: boolean }>();
  public purchases: PurchaseRecord[] = [];
  public entitlements: EntitlementRecord[] = [];
  public webhookEvents: WebhookEventRecord[] = [];
  public auditLogs: AuditLogRecord[] = [];
  public technicalReviews: TechnicalReviewRecord[] = [];
  private seq = 1;

  constructor(productMappings: ProductMapping[] = []) {
    this.productMappings = productMappings;
  }

  private nextId(prefix: string): string {
    this.seq += 1;
    return `${prefix}-${this.seq}`;
  }

  async getProductMappings() {
    return this.productMappings;
  }

  async findWebhookEventByKey(key: string) {
    return this.webhookEvents.find((e) => e.idempotencyKey === key) ?? null;
  }

  async saveWebhookEvent(event: Omit<WebhookEventRecord, 'id' | 'receivedAt'>) {
    const rec: WebhookEventRecord = {
      ...event,
      id: this.nextId('wh'),
      receivedAt: new Date().toISOString(),
    };
    this.webhookEvents.unshift(rec);
    return rec;
  }

  async findPurchaseByOrderId(orderId: string) {
    return this.purchases.find((p) => p.providerOrderId === orderId) ?? null;
  }

  async upsertPurchase(purchase: Omit<PurchaseRecord, 'id' | 'updatedAt'>) {
    const now = new Date().toISOString();
    const existing = this.purchases.find(
      (p) => p.provider === purchase.provider && p.providerOrderId === purchase.providerOrderId
    );
    if (existing) {
      Object.assign(existing, purchase, { updatedAt: now });
      return existing;
    }
    const created: PurchaseRecord = {
      ...purchase,
      id: this.nextId('pur'),
      updatedAt: now,
    };
    this.purchases.unshift(created);
    return created;
  }

  async listPurchasesByEmail(email: string) {
    const norm = email.trim().toLowerCase();
    return this.purchases.filter((p) => p.buyerEmail.toLowerCase() === norm);
  }

  async listAllPurchases() {
    return [...this.purchases];
  }

  async findUserProfileByEmail(email: string) {
    const norm = email.trim().toLowerCase();
    for (const p of this.profiles.values()) {
      if (p.email.toLowerCase() === norm) return p;
    }
    return null;
  }

  async findUserProfileById(userId: string) {
    return this.profiles.get(userId) ?? null;
  }

  async listEntitlementsByEmail(email: string) {
    const norm = email.trim().toLowerCase();
    return this.entitlements.filter((e) => e.buyerEmail.toLowerCase() === norm);
  }

  async listEntitlementsByPurchaseId(purchaseId: string) {
    return this.entitlements.filter((e) => e.purchaseId === purchaseId);
  }

  async listAllEntitlements() {
    return [...this.entitlements];
  }

  async createEntitlement(ent: Omit<EntitlementRecord, 'id' | 'grantedAt'>) {
    const created: EntitlementRecord = {
      ...ent,
      id: this.nextId('ent'),
      grantedAt: new Date().toISOString(),
    };
    this.entitlements.unshift(created);
    return created;
  }

  async updateEntitlementStatus(
    id: string,
    status: EntitlementRecord['status'],
    meta: { revokedAt?: string | null; reason?: string; updatedBy?: string | null }
  ) {
    const target = this.entitlements.find((e) => e.id === id);
    if (!target) throw new Error(`Entitlement não encontrado: ${id}`);
    target.status = status;
    if (meta.revokedAt !== undefined) target.revokedAt = meta.revokedAt;
    if (meta.reason !== undefined) target.reason = meta.reason;
    if (meta.updatedBy !== undefined) target.updatedBy = meta.updatedBy;
    return target;
  }

  async listWebhookEvents(limit = 50) {
    return this.webhookEvents.slice(0, limit);
  }

  async listAuditLogs(limit = 50) {
    return this.auditLogs.slice(0, limit);
  }

  async appendAuditLog(log: Omit<AuditLogRecord, 'id' | 'createdAt'>) {
    const rec: AuditLogRecord = {
      ...log,
      id: this.nextId('aud'),
      createdAt: new Date().toISOString(),
    };
    this.auditLogs.unshift(rec);
    return rec;
  }

  async saveTechnicalReview(rec: Omit<TechnicalReviewRecord, 'id' | 'createdAt'>) {
    const item: TechnicalReviewRecord = {
      ...rec,
      id: this.nextId('trev'),
      createdAt: new Date().toISOString(),
    };
    this.technicalReviews.unshift(item);
    return item;
  }

  async listTechnicalReviews(limit = 50) {
    return this.technicalReviews.slice(0, limit);
  }
}
