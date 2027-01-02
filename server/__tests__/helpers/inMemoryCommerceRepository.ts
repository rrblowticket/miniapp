import type {
  ApprovedTechnicalReferenceDTO,
  AuditLogRecord,
  CommerceRepository,
  EntitlementRecord,
  ProductMapping,
  PurchaseRecord,
  TechnicalReviewRecord,
  UserProfileRecord,
  WebhookEventRecord,
} from '../../types.js';

/**
 * Repositório em memória exclusivo para testes automatizados isolados.
 * Mantido sob server/__tests__/helpers/ para nunca integrar código de produção.
 */
export class InMemoryCommerceRepository implements CommerceRepository {
  public productMappings: ProductMapping[];
  public profiles = new Map<string, UserProfileRecord>();
  public purchases: PurchaseRecord[] = [];
  public entitlements: EntitlementRecord[] = [];
  public webhookEvents: WebhookEventRecord[] = [];
  public auditLogs: AuditLogRecord[] = [];
  public technicalReviews: TechnicalReviewRecord[] = [];
  public approvedTechnicalRefs: ApprovedTechnicalReferenceDTO[] = [];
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

  async updateProductKiwifyIds(
    slug: string,
    kiwifyProductId: string | null,
    kiwifyOfferIds: string[]
  ): Promise<ProductMapping> {
    const found = this.productMappings.find((p) => p.slug === slug);
    if (!found) throw new Error(`Produto não encontrado: ${slug}`);
    found.kiwifyProductIds = kiwifyProductId ? [kiwifyProductId] : [];
    found.kiwifyOfferIds = kiwifyOfferIds;
    return found;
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

  async listAllUsers() {
    return Array.from(this.profiles.values());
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

  async listApprovedTechnicalReferences() {
    return this.approvedTechnicalRefs;
  }
}
