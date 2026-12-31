export type ServerUserRole =
  | 'admin'
  | 'specialist_reviewer'
  | 'content_editor'
  | 'customer'
  | 'visitor';

export type AccessState =
  | 'active'
  | 'order_bump_only'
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

export interface UserProfileRecord {
  id: string;
  email: string;
  fullName?: string | null;
  role: ServerUserRole;
  emailVerified: boolean;
  professionalRegistry?: string | null;
  createdAt?: string;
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
  source: 'webhook' | 'manual_admin' | 'homologation_seed';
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
  reviewerEmail?: string | null;
  sourceReference?: string | null;
  targetModel?: string | null;
  reviewVersion?: string | null;
  justification: string;
  createdAt: string;
}

export interface ApprovedTechnicalReferenceDTO {
  id: string;
  fabricanteId: string;
  fabricanteNome: string;
  linha: string;
  modeloEvaporadora: string;
  modeloCondensadora: string;
  capacidadeBtu: number | null;
  tensaoNominal: string;
  tecnologia: 'On/Off' | 'Inverter';
  fluidoRefrigerante: string;
  specs: Record<string, string>;
  referenciaId: string;
  manualUrl: string;
  edicaoManual: string;
  paginaReferencia: string;
  dataConsulta: string;
  statusRevisao: 'Aprovado';
  revisadoPor: string;
  dataAprovacao: string;
}

export interface UserAccessSummary {
  userId: string;
  email: string;
  emailVerified: boolean;
  role: ServerUserRole;
  accessState: AccessState;
  hasAppAccess: boolean;
  hasOrderBumpAccess: boolean;
  hasBasicPdfAccess: boolean;
  activeEntitlements: string[];
  purchasesCount: number;
  lastPurchaseStatus?: PurchaseRecord['status'] | null;
  reason?: string;
}

export interface CommerceRepository {
  getProductMappings(): Promise<ProductMapping[]>;
  updateProductKiwifyIds?(
    slug: string,
    kiwifyProductId: string | null,
    kiwifyOfferIds: string[]
  ): Promise<ProductMapping>;
  findWebhookEventByKey(idempotencyKey: string): Promise<WebhookEventRecord | null>;
  saveWebhookEvent(event: Omit<WebhookEventRecord, 'id' | 'receivedAt'>): Promise<WebhookEventRecord>;
  findPurchaseByOrderId(orderId: string): Promise<PurchaseRecord | null>;
  upsertPurchase(purchase: Omit<PurchaseRecord, 'id' | 'updatedAt'>): Promise<PurchaseRecord>;
  listPurchasesByEmail(email: string): Promise<PurchaseRecord[]>;
  listAllPurchases(): Promise<PurchaseRecord[]>;
  listAllUsers(): Promise<UserProfileRecord[]>;
  findUserProfileByEmail(email: string): Promise<UserProfileRecord | null>;
  findUserProfileById(userId: string): Promise<UserProfileRecord | null>;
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
  listApprovedTechnicalReferences?(): Promise<ApprovedTechnicalReferenceDTO[]>;
}
