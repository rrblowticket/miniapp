import type { QuotationRecord, QuotationStatus } from '../types/quotation';
import { escapeHtml, formatBRL, fromCents, roundCents } from './printPdf';

export function calculateQuotationTotal(parts: {
  valorMateriais: number;
  valorMaoDeObra: number;
  valorServicosAdicionais: number;
  desconto: number;
}): number {
  const safe = (v: number) => (Number.isFinite(v) && v >= 0 ? roundCents(v) : 0);
  const totalCents =
    safe(parts.valorMateriais) +
    safe(parts.valorMaoDeObra) +
    safe(parts.valorServicosAdicionais) -
    safe(parts.desconto);
  return fromCents(Math.max(0, totalCents));
}

export function createQuotation(
  draft: Omit<QuotationRecord, 'id' | 'numero' | 'criadoEm' | 'atualizadoEm' | 'valorTotal'>
): QuotationRecord {
  const nowIso = new Date().toISOString();
  const suffix = String(Date.now()).slice(-6);
  const valorTotal = calculateQuotationTotal({
    valorMateriais: draft.valorMateriais,
    valorMaoDeObra: draft.valorMaoDeObra,
    valorServicosAdicionais: draft.valorServicosAdicionais,
    desconto: draft.desconto,
  });

  return {
    ...draft,
    id: `orc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    numero: `ORC-${suffix}`,
    criadoEm: nowIso,
    atualizadoEm: nowIso,
    valorTotal,
    aceiteManualRegistradoEm: draft.status === 'Aceito' ? nowIso : undefined,
  };
}

export function duplicateQuotation(source: QuotationRecord): QuotationRecord {
  const nowIso = new Date().toISOString();
  const suffix = String(Date.now()).slice(-6);
  return {
    ...source,
    id: `orc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    numero: `ORC-${suffix}`,
    status: 'Rascunho',
    criadoEm: nowIso,
    atualizadoEm: nowIso,
    aceiteManualRegistradoEm: undefined,
    itens: source.itens.map((i, idx) => ({ ...i, id: `item-${Date.now()}-${idx}` })),
  };
}

export function updateQuotationStatus(
  quote: QuotationRecord,
  status: QuotationStatus
): QuotationRecord {
  const nowIso = new Date().toISOString();
  return {
    ...quote,
    status,
    atualizadoEm: nowIso,
    aceiteManualRegistradoEm:
      status === 'Aceito' ? quote.aceiteManualRegistradoEm ?? nowIso : undefined,
  };
}

export function formatQuotationClipboard(q: QuotationRecord): string {
  const lines: string[] = [
    `*ORÇAMENTO ${q.numero}*`,
    q.tecnicoNome ? `Responsável: ${q.tecnicoNome}` : '',
    q.contato ? `Contato: ${q.contato}` : '',
    '',
    `Cliente: ${q.clienteNome || 'Não informado'}`,
    `Equipamento: ${q.equipamentoIdentificacao || 'A confirmar'}`,
    `Serviço: ${q.descricaoServico || 'Não especificado'}`,
    '',
    q.materiaisIncluidos ? `Materiais incluídos: ${q.materiaisIncluidos}` : '',
    `• Materiais: ${formatBRL(q.valorMateriais)}`,
    `• Mão de obra: ${formatBRL(q.valorMaoDeObra)}`,
    q.valorServicosAdicionais > 0
      ? `• Serviços adicionais: ${formatBRL(q.valorServicosAdicionais)}`
      : '',
    q.desconto > 0 ? `• Desconto: -${formatBRL(q.desconto)}` : '',
    `*Valor total: ${formatBRL(q.valorTotal)}*`,
    '',
    q.prazoEstimado ? `Prazo estimado: ${q.prazoEstimado}` : '',
    q.validadeProposta ? `Validade da proposta: ${q.validadeProposta}` : '',
    q.condicoesPagamento ? `Pagamento: ${q.condicoesPagamento}` : '',
    q.itensNaoIncluidos ? `Não incluído: ${q.itensNaoIncluidos}` : '',
    q.observacoes ? `Observações: ${q.observacoes}` : '',
    '',
    `Status interno: ${q.status}`,
  ];

  return lines.filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '')).join('\n').trim();
}

export function buildQuotationPrintableHtml(q: QuotationRecord): string {
  const logoHtml =
    q.logotipoDataUrl && q.logotipoDataUrl.startsWith('data:image/')
      ? `<img src="${q.logotipoDataUrl}" alt="Logotipo" class="logo" />`
      : '';

  const rows = [
    { desc: 'Materiais incluídos', detail: q.materiaisIncluidos || 'Conforme descrição', val: q.valorMateriais },
    { desc: 'Mão de obra técnica', detail: q.descricaoServico || 'Execução do serviço', val: q.valorMaoDeObra },
    ...(q.valorServicosAdicionais > 0
      ? [{ desc: 'Serviços adicionais', detail: 'Itens extras discriminados', val: q.valorServicosAdicionais }]
      : []),
    ...(q.desconto > 0
      ? [{ desc: 'Desconto comercial', detail: 'Aplicado nesta proposta', val: -q.desconto }]
      : []),
  ]
    .map(
      (row) => `<tr>
        <td><strong>${escapeHtml(row.desc)}</strong><br /><span style="color:#64748b;font-size:11px">${escapeHtml(row.detail)}</span></td>
        <td class="num">${escapeHtml(formatBRL(row.val))}</td>
      </tr>`
    )
    .join('');

  return `
    <div class="doc-header">
      <div style="display:flex;align-items:center;gap:12px;">
        ${logoHtml}
        <div>
          <h1 class="brand">${escapeHtml(q.tecnicoNome || 'Central Split Pro')}</h1>
          <p class="sub">${escapeHtml(q.contato || 'Proposta comercial')}</p>
        </div>
      </div>
      <div style="text-align:right">
        <span class="badge">${escapeHtml(q.numero)}</span>
        <p class="sub">Emissão: ${escapeHtml(new Date(q.criadoEm).toLocaleDateString('pt-BR'))}</p>
        <p class="sub">Status: <strong>${escapeHtml(q.status)}</strong></p>
      </div>
    </div>

    <div class="grid">
      <div class="box"><span class="label">Cliente</span><span class="value">${escapeHtml(q.clienteNome || 'Não informado')}</span></div>
      <div class="box"><span class="label">Equipamento</span><span class="value">${escapeHtml(q.equipamentoIdentificacao || 'A confirmar na visita')}</span></div>
      <div class="box"><span class="label">Prazo estimado</span><span class="value">${escapeHtml(q.prazoEstimado || 'A combinar')}</span></div>
      <div class="box"><span class="label">Validade</span><span class="value">${escapeHtml(q.validadeProposta || '7 dias')}</span></div>
    </div>

    <h2>Discriminação da proposta</h2>
    <table>
      <thead>
        <tr>
          <th>Descrição</th>
          <th class="num">Valor</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="total-box">
      <div>
        <strong>Valor Total da Proposta</strong>
        <div class="sub">Condições de pagamento: ${escapeHtml(q.condicoesPagamento || 'A combinar')}</div>
      </div>
      <div class="total-value">${escapeHtml(formatBRL(q.valorTotal))}</div>
    </div>

    ${q.itensNaoIncluidos ? `<h2>Itens não incluídos</h2><p>${escapeHtml(q.itensNaoIncluidos)}</p>` : ''}
    ${q.observacoes ? `<h2>Observações</h2><p>${escapeHtml(q.observacoes)}</p>` : ''}

    ${
      q.aceiteManualRegistradoEm
        ? `<div class="box" style="margin-top:14px;background:#f0fdf4;border-color:#86efac;">
             <span class="label">Registro manual de aceite</span>
             <span class="value">Registrado pelo técnico em ${escapeHtml(new Date(q.aceiteManualRegistradoEm).toLocaleString('pt-BR'))}.</span>
             <div class="sub">Controle operacional interno — não constitui assinatura eletrônica certificada.</div>
           </div>`
        : ''
    }

    <p class="note">Documento gerado por Central Split Pro. O aceite registrado manualmente pelo técnico serve exclusivamente para controle interno do atendimento e não substitui contrato ou assinatura eletrônica certificada.</p>
  `;
}
