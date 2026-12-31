import { AlertTriangle, CheckCircle2, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAuthAccess } from '../context/AuthAccessContext';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { ERROR_CODES } from '../data/error-codes';
import { INSTALLATION_RECORDS } from '../data/installations';

interface AdminSnapshot {
  purchases: Array<{
    id: string;
    providerOrderId: string;
    buyerEmail: string;
    productName?: string | null;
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
}

export function AdminConsolePage() {
  const { role, accessToken, hasAppAccess } = useAuthAccess();
  const isAdmin = role === 'admin' && hasAppAccess;
  const isReviewer = (role === 'specialist_reviewer' || role === 'admin') && hasAppAccess;

  const [tab, setTab] = useState<'compradores' | 'revisao'>(isAdmin ? 'compradores' : 'revisao');
  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Ação manual de acesso
  const [targetEmail, setTargetEmail] = useState('');
  const [justification, setJustification] = useState('');
  const [manualAction, setManualAction] = useState<'grant_manual' | 'revoke_manual'>('grant_manual');

  // Revisão técnica
  const [reviewEntityType, setReviewEntityType] = useState<'installation' | 'card' | 'error_code'>('installation');
  const [reviewEntityId, setReviewEntityId] = useState(INSTALLATION_RECORDS[0]?.id ?? '');
  const [reviewNewStatus, setReviewNewStatus] = useState('Pendente de revisão técnica');
  const [reviewJustification, setReviewJustification] = useState('');

  const loadSnapshot = useCallback(async () => {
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
    if (!isAdmin || tab !== 'compradores' || !accessToken) return;
    let active = true;
    fetch('/api/admin/access', {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    })
      .then(async (res) => {
        const data = (await res.json()) as AdminSnapshot & { ok: boolean; error?: string };
        if (!active) return;
        if (!res.ok || !data.ok) {
          setMsg({ type: 'err', text: data.error ?? 'Acesso negado pelo servidor.' });
          return;
        }
        setSnapshot(data);
      })
      .catch(() => {
        if (!active) return;
        setMsg({ type: 'err', text: 'Não foi possível consultar /api/admin/access.' });
      });
    return () => {
      active = false;
    };
  }, [accessToken, isAdmin, tab]);

  if (!isAdmin && !isReviewer) {
    return (
      <div className="app-card rounded-2xl p-6 text-center space-y-2">
        <Lock className="mx-auto h-7 w-7 text-red-400" />
        <h1 className="text-base font-bold text-primary-theme">Acesso administrativo restrito</h1>
        <p className="text-xs text-muted-theme">
          Esta área exige autenticação verificada no servidor com perfil{' '}
          <code>admin</code> ou <code>specialist_reviewer</code>.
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
        justification,
      }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setMsg({ type: 'err', text: data.error ?? 'Erro ao aplicar ação administrativa.' });
      return;
    }
    setMsg({ type: 'ok', text: 'Alteração registrada com sucesso e gravada em audit_logs.' });
    setJustification('');
    void loadSnapshot();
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
        justification: reviewJustification,
      }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setMsg({ type: 'err', text: data.error ?? 'Erro ao registrar revisão técnica.' });
      return;
    }
    setMsg({ type: 'ok', text: 'Decisão técnica registrada no servidor.' });
    setReviewJustification('');
  };

  const pendingCardsCount = KNOWLEDGE_CARDS.filter(
    (c) => c.statusRevisao !== 'DOCUMENTADO' && c.statusRevisao !== 'APROVADO PARA PUBLICAÇÃO'
  ).length;
  const pendingCodesCount = ERROR_CODES.filter(
    (c) => c.statusRevisao !== 'DOCUMENTADO' && c.statusRevisao !== 'APROVADO PARA PUBLICAÇÃO'
  ).length;

  return (
    <div className="animate-view space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-primary-theme">
            <ShieldCheck className="h-5 w-5 text-[#F97316]" />
            Painel Administrativo
          </h1>
          <p className="text-xs text-muted-theme">
            Todas as ações são validadas no servidor e registradas em trilha de auditoria.
          </p>
        </div>
        {isAdmin && tab === 'compradores' && (
          <button
            type="button"
            onClick={() => void loadSnapshot()}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-theme px-3 text-xs font-semibold text-[#38BDF8]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Atualizar
          </button>
        )}
      </div>

      <div className="flex gap-2">
        {isAdmin && (
          <button
            type="button"
            onClick={() => setTab('compradores')}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${
              tab === 'compradores'
                ? 'border-[#F97316] bg-[#F97316]/15 text-[#FB923C]'
                : 'border-theme text-secondary-theme'
            }`}
          >
            Compradores & Acessos
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab('revisao')}
          className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${
            tab === 'revisao'
              ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#38BDF8]'
              : 'border-theme text-secondary-theme'
          }`}
        >
          Revisão Técnica ({pendingCardsCount + pendingCodesCount + INSTALLATION_RECORDS.length})
        </button>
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

      {tab === 'compradores' && isAdmin ? (
        <div className="space-y-4">
          {/* Concessão / revogação manual com justificativa obrigatória */}
          <form onSubmit={handleManualSubmit} className="app-card rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-primary-theme">
              Concessão ou revogação manual (com justificativa obrigatória)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="email"
                required
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                placeholder="e-mail@comprador.com"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <select
                aria-label="Ação administrativa"
                value={manualAction}
                onChange={(e) =>
                  setManualAction(e.target.value as 'grant_manual' | 'revoke_manual')
                }
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="grant_manual">Conceder acesso (Plano Completo)</option>
                <option value="revoke_manual">Revogar acesso ativo</option>
              </select>
              <button
                type="submit"
                className="h-9 rounded-xl bg-[#F97316] px-4 text-xs font-bold text-[#091D30]"
              >
                Executar ação
              </button>
            </div>
            <textarea
              rows={2}
              required
              minLength={10}
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="Justificativa detalhada (mínimo de 10 caracteres)..."
              className="app-input w-full rounded-xl p-2.5 text-xs"
            />
          </form>

          {/* Listagem de compras e acessos */}
          <section className="app-card rounded-2xl p-4 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-primary-theme">
              Compras registradas ({snapshot?.purchases.length ?? 0})
            </h2>
            {!snapshot || snapshot.purchases.length === 0 ? (
              <p className="text-muted-theme">Nenhuma compra registrada ainda.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-theme text-[10px] uppercase text-muted-theme">
                      <th className="py-2 pr-2">Comprador</th>
                      <th className="py-2 pr-2">Pedido</th>
                      <th className="py-2 pr-2">Plano</th>
                      <th className="py-2 pr-2">Status</th>
                      <th className="py-2">Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {snapshot.purchases.map((p) => (
                      <tr key={p.id} className="border-b border-theme/50">
                        <td className="py-2 pr-2 font-mono">{p.buyerEmail}</td>
                        <td className="py-2 pr-2 font-mono">{p.providerOrderId}</td>
                        <td className="py-2 pr-2">{p.productSlug ?? '—'}</td>
                        <td className="py-2 pr-2 font-semibold">{p.status}</td>
                        <td className="py-2">
                          {new Date(p.purchasedAt).toLocaleDateString('pt-BR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="app-card rounded-2xl p-4 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-primary-theme">
              Histórico de eventos e auditoria
            </h2>
            <p className="text-muted-theme">
              Webhooks recentes: {snapshot?.webhookEvents.length ?? 0} · Logs administrativos:{' '}
              {snapshot?.auditLogs.length ?? 0}
            </p>
            {(snapshot?.auditLogs ?? []).slice(0, 8).map((log) => (
              <div key={log.id} className="rounded-lg border border-theme px-3 py-2 text-[11px]">
                <span className="font-mono font-bold text-[#38BDF8]">{log.action}</span> ·{' '}
                {log.entityType} ({log.entityId ?? '—'}) ·{' '}
                <span className="text-muted-theme">
                  {new Date(log.createdAt).toLocaleString('pt-BR')}
                </span>
              </div>
            ))}
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="app-card rounded-xl p-3">
              <p className="font-mono text-lg font-extrabold text-[#FB923C]">
                {INSTALLATION_RECORDS.length}
              </p>
              <p className="text-[10px] text-muted-theme">Instalação pendente</p>
            </div>
            <div className="app-card rounded-xl p-3">
              <p className="font-mono text-lg font-extrabold text-[#38BDF8]">{pendingCardsCount}</p>
              <p className="text-[10px] text-muted-theme">Fichas pendentes</p>
            </div>
            <div className="app-card rounded-xl p-3">
              <p className="font-mono text-lg font-extrabold text-[#22C55E]">{pendingCodesCount}</p>
              <p className="text-[10px] text-muted-theme">Códigos pendentes</p>
            </div>
          </div>

          <form onSubmit={handleTechReviewSubmit} className="app-card rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-primary-theme">
              Registrar decisão de revisão técnica
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                aria-label="Tipo de registro técnico"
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
                placeholder="ID do registro"
                className="app-input h-9 rounded-xl px-3 font-mono text-xs"
              />
              <select
                aria-label="Novo status técnico"
                value={reviewNewStatus}
                onChange={(e) => setReviewNewStatus(e.target.value)}
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="Rascunho">Rascunho</option>
                <option value="Fonte documental identificada">Fonte documental identificada</option>
                <option value="Pendente de revisão técnica">Pendente de revisão técnica</option>
                <option value="Aprovado por especialista">Aprovado por especialista</option>
                <option value="Arquivado">Arquivado</option>
              </select>
            </div>
            <textarea
              rows={2}
              required
              minLength={10}
              value={reviewJustification}
              onChange={(e) => setReviewJustification(e.target.value)}
              placeholder="Parecer / justificativa técnica com referência documental (mínimo 10 caracteres)..."
              className="app-input w-full rounded-xl p-2.5 text-xs"
            />
            <button
              type="submit"
              className="h-9 rounded-xl bg-[#0EA5E9] px-4 text-xs font-bold text-[#091D30]"
            >
              Registrar decisão técnica
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
