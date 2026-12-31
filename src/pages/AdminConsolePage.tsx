import { AlertTriangle, CheckCircle2, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAuthAccess } from '../context/AuthAccessContext';

interface AdminSnapshot {
  users: Array<{
    id: string;
    email: string;
    role: string;
    emailVerified: boolean;
    createdAt?: string;
  }>;
  products: Array<{
    slug: string;
    name: string;
    planType: string;
    grantsAppAccess: boolean;
    entitlementKey: string;
    kiwifyProductIds: string[];
    kiwifyOfferIds: string[];
  }>;
  purchases: Array<{
    id: string;
    providerOrderId: string;
    buyerEmail: string;
    productSlug?: string | null;
    status: string;
    purchasedAt: string;
  }>;
  entitlements: Array<{
    id: string;
    buyerEmail: string;
    entitlementKey: string;
    status: string;
    source: string;
    reason?: string | null;
    grantedAt: string;
  }>;
  webhookEvents: Array<{
    id: string;
    eventType: string;
    orderId?: string | null;
    outcome: string;
    receivedAt: string;
  }>;
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    createdAt: string;
  }>;
  technicalReviews: Array<{
    id: string;
    entityType: string;
    entityId: string;
    newStatus: string;
    reviewerEmail?: string | null;
    createdAt: string;
  }>;
}

interface PendingReviewItem {
  entityType: 'installation' | 'card' | 'error_code';
  entityId: string;
  titulo: string;
  fabricante: string;
  linhaModelo: string;
  statusAtual: string;
  fonteReferencia: string;
  versaoDoc: string;
}

export function AdminConsolePage() {
  const { role, accessToken, hasAppAccess } = useAuthAccess();
  const isAdmin = role === 'admin' && hasAppAccess;
  const isSpecialist = role === 'specialist_reviewer' && hasAppAccess;
  const canSeeTechReview = isAdmin || isSpecialist;

  const [tab, setTab] = useState<
    'usuarios' | 'licencas' | 'compras' | 'produtos' | 'auditoria' | 'revisao'
  >(isAdmin ? 'usuarios' : 'revisao');

  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null);
  const [pendingItems, setPendingItems] = useState<PendingReviewItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Licença manual
  const [targetEmail, setTargetEmail] = useState('');
  const [entitlementKey, setEntitlementKey] = useState('app_central_split_pro');
  const [manualAction, setManualAction] = useState<'grant_manual' | 'revoke_manual'>('grant_manual');
  const [justification, setJustification] = useState('');

  // Produto Kiwify
  const [prodSlug, setProdSlug] = useState('plano_completo_central_split_pro');
  const [kiwifyProductId, setKiwifyProductId] = useState('');
  const [kiwifyOfferIds, setKiwifyOfferIds] = useState('');

  // Revisão técnica
  const [reviewEntityType, setReviewEntityType] = useState<'installation' | 'card' | 'error_code'>('installation');
  const [reviewEntityId, setReviewEntityId] = useState('');
  const [reviewNewStatus, setReviewNewStatus] = useState('Pendente de revisão');
  const [reviewSourceRef, setReviewSourceRef] = useState('');
  const [reviewModel, setReviewModel] = useState('');
  const [reviewVersion, setReviewVersion] = useState('');
  const [reviewJustification, setReviewJustification] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!isAdmin || !accessToken) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/access', {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: 'no-store',
      });
      const data = (await res.json()) as AdminSnapshot & { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMsg({ type: 'err', text: data.error ?? 'Acesso negado pelo servidor.' });
        return;
      }
      setSnapshot(data);
    } catch {
      setMsg({ type: 'err', text: 'Não foi possível consultar /api/admin/access.' });
    } finally {
      setLoading(false);
    }
  }, [accessToken, isAdmin]);

  useEffect(() => {
    if (!isAdmin || tab === 'revisao' || !accessToken) return;
    let active = true;
    fetch('/api/admin/access', {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    })
      .then(async (res) => {
        const data = (await res.json()) as AdminSnapshot & { ok: boolean; error?: string };
        if (!active) return;
        if (res.ok && data.ok) setSnapshot(data);
        else setMsg({ type: 'err', text: data.error ?? 'Acesso negado.' });
      })
      .catch(() => {
        if (active) setMsg({ type: 'err', text: 'Erro de comunicação com /api/admin/access.' });
      });
    return () => {
      active = false;
    };
  }, [accessToken, isAdmin, tab]);

  useEffect(() => {
    if (!canSeeTechReview || tab !== 'revisao' || !accessToken) return;
    let active = true;
    fetch('/api/admin/technical-review', {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          ok: boolean;
          pendingItems?: PendingReviewItem[];
          error?: string;
        };
        if (!active) return;
        if (res.ok && data.ok && Array.isArray(data.pendingItems)) {
          setPendingItems(data.pendingItems);
        }
      })
      .catch(() => {
        if (active) setMsg({ type: 'err', text: 'Erro ao carregar fila técnica do servidor.' });
      });
    return () => {
      active = false;
    };
  }, [accessToken, canSeeTechReview, tab]);

  if (!isAdmin && !isSpecialist) {
    return (
      <div className="app-card rounded-2xl p-6 text-center space-y-2">
        <Lock className="mx-auto h-7 w-7 text-red-400" />
        <h1 className="text-base font-bold text-primary-theme">Acesso administrativo restrito</h1>
        <p className="text-xs text-muted-theme">
          Exige perfil verificado no servidor (<code>admin</code> ou{' '}
          <code>specialist_reviewer</code>).
        </p>
      </div>
    );
  }

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setMsg(null);
    const res = await fetch('/api/admin/access', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: manualAction,
        targetEmail,
        entitlementKey,
        justification,
      }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setMsg({ type: 'err', text: data.error ?? 'Erro ao aplicar ação.' });
      return;
    }
    setMsg({ type: 'ok', text: 'Licença atualizada e gravada em audit_logs.' });
    setJustification('');
    void loadAdminData();
  };

  const handleProductMappingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setMsg(null);
    const res = await fetch('/api/admin/access', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'update_product_mapping',
        slug: prodSlug,
        kiwifyProductId: kiwifyProductId.trim() || null,
        kiwifyOfferIds,
      }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setMsg({ type: 'err', text: data.error ?? 'Erro ao atualizar produto.' });
      return;
    }
    setMsg({ type: 'ok', text: 'Mapeamento Kiwify do produto atualizado.' });
    void loadAdminData();
  };

  const handleTechReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setMsg(null);
    const res = await fetch('/api/admin/technical-review', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        entityType: reviewEntityType,
        entityId: reviewEntityId,
        newStatus: reviewNewStatus,
        sourceReference: reviewSourceRef,
        targetModel: reviewModel,
        reviewVersion: reviewVersion,
        justification: reviewJustification,
      }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setMsg({ type: 'err', text: data.error ?? 'Operação bloqueada pelo servidor.' });
      return;
    }
    setMsg({ type: 'ok', text: 'Decisão técnica registrada com trilha de auditoria.' });
    setReviewJustification('');
  };

  const adminTabs = isAdmin
    ? [
        { id: 'usuarios', label: 'Usuários' },
        { id: 'licencas', label: 'Licenças' },
        { id: 'compras', label: 'Compras' },
        { id: 'produtos', label: 'Produtos' },
        { id: 'auditoria', label: 'Webhooks & Auditoria' },
        { id: 'revisao', label: 'Revisão Técnica' },
      ]
    : [{ id: 'revisao', label: 'Revisão Técnica' }];

  return (
    <div className="animate-view space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-primary-theme">
            <ShieldCheck className="h-5 w-5 text-[#F97316]" />
            Painel {isSpecialist && !isAdmin ? 'de Revisão Técnica' : 'Administrativo'}
          </h1>
          <p className="text-xs text-muted-theme">
            Separação de funções ativa: {isAdmin ? 'gestão comercial (sem aprovação técnica)' : 'aprovação técnica (sem dados comerciais)'}.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => void loadAdminData()}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-theme px-3 text-xs font-semibold text-[#38BDF8]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Atualizar
          </button>
        )}
      </div>

      <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {adminTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold ${
              tab === t.id
                ? 'border-[#F97316] bg-[#F97316]/15 text-[#FB923C]'
                : 'border-theme text-secondary-theme'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {msg && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
            msg.type === 'ok'
              ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
              : 'border-[#DC2626]/40 bg-[#DC2626]/10 text-red-300'
          }`}
        >
          {msg.type === 'ok' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{msg.text}</span>
        </div>
      )}

      {tab === 'usuarios' && isAdmin && (
        <section className="app-card rounded-2xl p-4 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-primary-theme">
            Usuários cadastrados ({snapshot?.users.length ?? 0})
          </h2>
          {(snapshot?.users ?? []).length === 0 ? (
            <p className="text-muted-theme">Nenhum perfil encontrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-theme text-[10px] uppercase text-muted-theme">
                    <th className="py-2 pr-2">E-mail</th>
                    <th className="py-2 pr-2">Perfil</th>
                    <th className="py-2">Verificado</th>
                  </tr>
                </thead>
                <tbody>
                  {(snapshot?.users ?? []).map((u) => (
                    <tr key={u.id} className="border-b border-theme/50">
                      <td className="py-2 pr-2 font-mono">{u.email}</td>
                      <td className="py-2 pr-2 font-semibold">{u.role}</td>
                      <td className="py-2">{u.emailVerified ? 'Sim' : 'Não'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'licencas' && isAdmin && (
        <div className="space-y-4">
          <form onSubmit={handleManualSubmit} className="app-card rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-primary-theme">
              Conceder ou revogar licença manualmente
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="email"
                required
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                placeholder="e-mail@usuario.com"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <select
                aria-label="Produto / Licença"
                value={entitlementKey}
                onChange={(e) => setEntitlementKey(e.target.value)}
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="app_central_split_pro">Plano Completo (App Central Split Pro)</option>
                <option value="ferramentas_tecnico_moderno">Order Bump (Ferramentas do Técnico Moderno)</option>
                <option value="diagnostico_pdf_5_0">Plano Básico (Diagnóstico 5.0 PDF)</option>
              </select>
              <select
                aria-label="Ação"
                value={manualAction}
                onChange={(e) =>
                  setManualAction(e.target.value as 'grant_manual' | 'revoke_manual')
                }
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="grant_manual">Conceder licença</option>
                <option value="revoke_manual">Revogar licença ativa</option>
              </select>
              <button
                type="submit"
                className="h-9 rounded-xl bg-[#F97316] px-4 text-xs font-bold text-[#091D30]"
              >
                Aplicar alteração
              </button>
            </div>
            <textarea
              rows={2}
              required
              minLength={10}
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="Justificativa obrigatória (mínimo 10 caracteres)..."
              className="app-input w-full rounded-xl p-2.5 text-xs"
            />
          </form>

          <section className="app-card rounded-2xl p-4 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-primary-theme">
              Licenças registradas ({snapshot?.entitlements.length ?? 0})
            </h2>
            {(snapshot?.entitlements ?? []).map((ent) => (
              <div key={ent.id} className="rounded-lg border border-theme p-2.5 text-[11px]">
                <span className="font-mono font-bold text-primary-theme">{ent.buyerEmail}</span> ·{' '}
                <span className="font-mono text-[#38BDF8]">{ent.entitlementKey}</span> ·{' '}
                <strong className={ent.status === 'active' ? 'text-[#22C55E]' : 'text-[#FB923C]'}>
                  {ent.status}
                </strong>{' '}
                ({ent.source})
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'compras' && isAdmin && (
        <section className="app-card rounded-2xl p-4 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-primary-theme">
            Compras registradas ({snapshot?.purchases.length ?? 0})
          </h2>
          {(snapshot?.purchases ?? []).length === 0 ? (
            <p className="text-muted-theme">Nenhuma compra registrada.</p>
          ) : (
            (snapshot?.purchases ?? []).map((p) => (
              <div key={p.id} className="rounded-lg border border-theme p-2.5 text-[11px]">
                <span className="font-mono font-bold">{p.providerOrderId}</span> · {p.buyerEmail} ·{' '}
                <strong>{p.status}</strong> ({p.productSlug ?? '—'})
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'produtos' && isAdmin && (
        <div className="space-y-4">
          <form onSubmit={handleProductMappingSubmit} className="app-card rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-primary-theme">
              Vincular IDs reais da Kiwify aos produtos
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                aria-label="Selecionar plano/produto"
                value={prodSlug}
                onChange={(e) => setProdSlug(e.target.value)}
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="plano_basico_pdf">Plano Básico (PDF)</option>
                <option value="plano_completo_central_split_pro">Plano Completo (App)</option>
                <option value="order_bump_ferramentas">Order Bump (Ferramentas)</option>
              </select>
              <input
                type="text"
                value={kiwifyProductId}
                onChange={(e) => setKiwifyProductId(e.target.value)}
                placeholder="ID real do Produto Kiwify"
                className="app-input h-9 rounded-xl px-3 font-mono text-xs"
              />
              <input
                type="text"
                value={kiwifyOfferIds}
                onChange={(e) => setKiwifyOfferIds(e.target.value)}
                placeholder="ID(s) de oferta (vírgula)"
                className="app-input h-9 rounded-xl px-3 font-mono text-xs"
              />
            </div>
            <button
              type="submit"
              className="h-9 rounded-xl bg-[#0EA5E9] px-4 text-xs font-bold text-[#091D30]"
            >
              Salvar mapeamento
            </button>
          </form>

          <section className="app-card rounded-2xl p-4 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-primary-theme">Matriz comercial ativa</h2>
            {(snapshot?.products ?? []).map((p) => (
              <div key={p.slug} className="rounded-lg border border-theme p-2.5 text-[11px]">
                <p className="font-bold text-primary-theme">{p.name}</p>
                <p className="text-muted-theme">
                  Licença: <code>{p.entitlementKey}</code> · Kiwify ID:{' '}
                  <code>{p.kiwifyProductIds.join(', ') || 'aguardando configuração'}</code>
                </p>
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'auditoria' && isAdmin && (
        <div className="space-y-4 text-xs">
          <section className="app-card rounded-2xl p-4 space-y-2">
            <h2 className="text-sm font-bold text-primary-theme">
              Eventos de webhook ({snapshot?.webhookEvents.length ?? 0})
            </h2>
            {(snapshot?.webhookEvents ?? []).slice(0, 15).map((ev) => (
              <div key={ev.id} className="rounded-lg border border-theme p-2 text-[11px]">
                <span className="font-mono font-bold text-[#38BDF8]">{ev.eventType}</span> ·{' '}
                {ev.outcome} · {new Date(ev.receivedAt).toLocaleString('pt-BR')}
              </div>
            ))}
          </section>
          <section className="app-card rounded-2xl p-4 space-y-2">
            <h2 className="text-sm font-bold text-primary-theme">
              Trilha de auditoria ({snapshot?.auditLogs.length ?? 0})
            </h2>
            {(snapshot?.auditLogs ?? []).slice(0, 20).map((log) => (
              <div key={log.id} className="rounded-lg border border-theme p-2 text-[11px]">
                <span className="font-mono font-bold text-[#FB923C]">{log.action}</span> ·{' '}
                {log.entityType} ({log.entityId ?? '—'}) ·{' '}
                {new Date(log.createdAt).toLocaleString('pt-BR')}
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'revisao' && (
        <div className="space-y-4">
          <form onSubmit={handleTechReviewSubmit} className="app-card rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-primary-theme">
              Registrar revisão técnica (5 status oficiais)
            </h2>
            {isAdmin && !isSpecialist && (
              <p className="rounded-xl border border-[#F97316]/35 bg-[#F97316]/10 p-2.5 text-[11px] text-[#FB923C]">
                Por Separação de Funções (SoD), administradores não podem marcar itens como{' '}
                <strong>Aprovado</strong> — somente o Especialista Revisor autorizado.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                aria-label="Tipo"
                value={reviewEntityType}
                onChange={(e) =>
                  setReviewEntityType(e.target.value as 'installation' | 'card' | 'error_code')
                }
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="installation">Instalação</option>
                <option value="card">Ficha diagnóstico</option>
                <option value="error_code">Código de erro</option>
              </select>
              <input
                type="text"
                required
                value={reviewEntityId}
                onChange={(e) => setReviewEntityId(e.target.value)}
                placeholder="Selecione um item na fila abaixo"
                className="app-input h-9 rounded-xl px-3 font-mono text-xs"
              />
              <select
                aria-label="Status"
                value={reviewNewStatus}
                onChange={(e) => setReviewNewStatus(e.target.value)}
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="Rascunho">Rascunho</option>
                <option value="Fonte documental identificada">Fonte documental identificada</option>
                <option value="Pendente de revisão">Pendente de revisão</option>
                {isSpecialist && <option value="Aprovado">Aprovado</option>}
                <option value="Arquivado">Arquivado</option>
              </select>
              <input
                type="text"
                value={reviewSourceRef}
                onChange={(e) => setReviewSourceRef(e.target.value)}
                placeholder="Fonte documental / seção"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="text"
                value={reviewModel}
                onChange={(e) => setReviewModel(e.target.value)}
                placeholder="Modelo exato verificado"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="text"
                value={reviewVersion}
                onChange={(e) => setReviewVersion(e.target.value)}
                placeholder="Versão da revisão"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
            </div>
            <textarea
              rows={2}
              required
              minLength={10}
              value={reviewJustification}
              onChange={(e) => setReviewJustification(e.target.value)}
              placeholder="Parecer técnico com referência documental (mínimo 10 caracteres)..."
              className="app-input w-full rounded-xl p-2.5 text-xs"
            />
            <button
              type="submit"
              className="h-9 rounded-xl bg-[#0EA5E9] px-4 text-xs font-bold text-[#091D30]"
            >
              Registrar decisão técnica
            </button>
          </form>

          <section className="app-card rounded-2xl p-4 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-primary-theme">
              Fila técnica isolada no servidor ({pendingItems.length} registros)
            </h2>
            <div className="max-h-96 overflow-y-auto space-y-1.5">
              {pendingItems.map((item) => (
                <button
                  key={`${item.entityType}-${item.entityId}`}
                  type="button"
                  onClick={() => {
                    setReviewEntityType(item.entityType);
                    setReviewEntityId(item.entityId);
                    setReviewSourceRef(item.fonteReferencia);
                    setReviewModel(item.linhaModelo);
                    setReviewVersion(item.versaoDoc);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-theme p-2.5 text-left hover:border-[#0EA5E9]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-primary-theme">{item.titulo}</p>
                    <p className="text-[10px] font-mono text-muted-theme">
                      {item.entityType} · {item.entityId}
                    </p>
                  </div>
                  <span className="shrink-0 rounded bg-[#F97316]/15 px-2 py-0.5 text-[10px] font-bold text-[#FB923C]">
                    {item.statusAtual}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
