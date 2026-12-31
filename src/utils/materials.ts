import { getApprovedInstallationSpecs, UNAVAILABLE_SPEC_MESSAGE } from '../data/installations';
import type { InstallationRecord } from '../types/installation';
import {
  MATERIAL_CATEGORIES,
  type MaterialCategory,
  type MaterialItem,
  type MaterialListRecord,
} from '../types/materials';
import { escapeHtml, formatBRL, fromCents, roundCents } from './printPdf';

export interface MaterialCatalogTemplate {
  categoria: MaterialCategory;
  descricao: string;
  unidade: string;
}

/**
 * Catálogo neutro de apoio. Não atribui bitola, disjuntor ou cabo automaticamente
 * pela capacidade em BTU/h; o técnico informa/confere com o manual oficial aprovado.
 */
export const NEUTRAL_MATERIAL_TEMPLATES: MaterialCatalogTemplate[] = [
  { categoria: 'Tubulações', descricao: 'Tubulação de cobre linha de líquido (confirmar bitola no manual)', unidade: 'm' },
  { categoria: 'Tubulações', descricao: 'Tubulação de cobre linha de gás (confirmar bitola no manual)', unidade: 'm' },
  { categoria: 'Isolamento', descricao: 'Isolamento térmico elastomérico compatível com a tubulação', unidade: 'm' },
  { categoria: 'Drenagem', descricao: 'Mangueira cristal ou tubo de PVC para dreno', unidade: 'm' },
  { categoria: 'Cabos', descricao: 'Cabo de interligação / alimentação (confirmar seção no manual e NBR 5410)', unidade: 'm' },
  { categoria: 'Suportes', descricao: 'Par de suportes para condensadora compatível com o peso do equipamento', unidade: 'par' },
  { categoria: 'Fixadores', descricao: 'Kit de buchas, parafusos e arruelas / coxins antivibração', unidade: 'kit' },
  { categoria: 'Acabamento', descricao: 'Canaleta de acabamento ou fita de acabamento UV', unidade: 'un' },
  { categoria: 'Consumíveis', descricao: 'Fita PVC, abraçadeiras, massa de calafetar e terminais', unidade: 'kit' },
  { categoria: 'Outros materiais', descricao: 'Item adicional especificado para o atendimento', unidade: 'un' },
];

export interface MaterialListSummary {
  subtotalsByCategory: Record<MaterialCategory, number>;
  totalEstoqueDisponivel: number;
  totalAComprar: number;
  totalGeral: number;
  itensAComprar: number;
  itensAdquiridos: number;
  itensDisponiveis: number;
}

export function calculateMaterialListSummary(items: MaterialItem[]): MaterialListSummary {
  const subtotalsCents: Record<MaterialCategory, number> = {
    Tubulações: 0,
    Isolamento: 0,
    Drenagem: 0,
    Cabos: 0,
    Suportes: 0,
    Fixadores: 0,
    Acabamento: 0,
    Consumíveis: 0,
    'Outros materiais': 0,
  };

  let estoqueCents = 0;
  let comprarCents = 0;
  let itensAComprar = 0;
  let itensAdquiridos = 0;
  let itensDisponiveis = 0;

  for (const item of items) {
    const qty = Number.isFinite(item.quantidade) && item.quantidade > 0 ? item.quantidade : 0;
    const unitCents =
      Number.isFinite(item.precoUnitario) && item.precoUnitario >= 0
        ? roundCents(item.precoUnitario)
        : 0;
    const lineCents = Math.round(qty * unitCents);

    subtotalsCents[item.categoria] += lineCents;
    if (item.jaDisponivel) {
      estoqueCents += lineCents;
      itensDisponiveis += 1;
    } else {
      comprarCents += lineCents;
      itensAComprar += 1;
      if (item.adquirido) itensAdquiridos += 1;
    }
  }

  const subtotalsByCategory = MATERIAL_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat] = fromCents(subtotalsCents[cat]);
      return acc;
    },
    {} as Record<MaterialCategory, number>
  );

  return {
    subtotalsByCategory,
    totalEstoqueDisponivel: fromCents(estoqueCents),
    totalAComprar: fromCents(comprarCents),
    totalGeral: fromCents(estoqueCents + comprarCents),
    itensAComprar,
    itensAdquiridos,
    itensDisponiveis,
  };
}

/**
 * Importa materiais a partir de um registro técnico somente se aprovado por especialista.
 * Nunca gera especificações automáticas a partir de registros pendentes ou não verificados.
 */
export function importMaterialsFromApprovedSpec(
  record: InstallationRecord,
  estimatedLengthM: number
): { allowed: true; items: MaterialItem[] } | { allowed: false; message: string } {
  const specs = getApprovedInstallationSpecs(record);
  if (!specs) {
    return {
      allowed: false,
      message: UNAVAILABLE_SPEC_MESSAGE,
    };
  }

  const safeLength = Math.max(1, Number.isFinite(estimatedLengthM) ? estimatedLengthM : 3);
  const now = Date.now();
  const items: MaterialItem[] = [
    {
      id: `mat-spec-liq-${now}`,
      categoria: 'Tubulações',
      descricao: `Cobre linha de líquido — ${specs.tubulacaoLiquido} (${specs.espessuraTubulacao})`,
      unidade: 'm',
      quantidade: safeLength,
      precoUnitario: 0,
      jaDisponivel: false,
      adquirido: false,
      origemSpecAprovada: true,
    },
    {
      id: `mat-spec-gas-${now}`,
      categoria: 'Tubulações',
      descricao: `Cobre linha de gás — ${specs.tubulacaoGas} (${specs.espessuraTubulacao})`,
      unidade: 'm',
      quantidade: safeLength,
      precoUnitario: 0,
      jaDisponivel: false,
      adquirido: false,
      origemSpecAprovada: true,
    },
    {
      id: `mat-spec-ele-${now}`,
      categoria: 'Cabos',
      descricao: `Infraestrutura elétrica conforme manual aprovado: ${specs.requisitosInfraEletrica}`,
      unidade: 'kit',
      quantidade: 1,
      precoUnitario: 0,
      jaDisponivel: false,
      adquirido: false,
      origemSpecAprovada: true,
    },
  ];

  return { allowed: true, items };
}

export function formatMaterialListWhatsApp(list: MaterialListRecord): string {
  const summary = calculateMaterialListSummary(list.itens);
  const lines: string[] = [
    `*LISTA DE MATERIAIS — Central Split Pro*`,
    `Serviço: ${list.clienteOuServico || list.titulo || 'Não informado'}`,
  ];
  if (list.fabricante || list.modelo) {
    lines.push(`Equipamento: ${[list.fabricante, list.modelo].filter(Boolean).join(' ')}`);
  }
  if (list.capacidadeBtu) {
    lines.push(`Capacidade: ${list.capacidadeBtu}`);
  }
  if (list.comprimentoEstimadoM > 0) {
    lines.push(`Comprimento estimado: ${list.comprimentoEstimadoM} m`);
  }
  lines.push('');

  for (const cat of MATERIAL_CATEGORIES) {
    const catItems = list.itens.filter((i) => i.categoria === cat);
    if (catItems.length === 0) continue;
    lines.push(`*${cat}*`);
    for (const item of catItems) {
      const statusTag = item.jaDisponivel
        ? '[Já disponível]'
        : item.adquirido
          ? '[Adquirido]'
          : '[Comprar]';
      const subtotal = fromCents(Math.round(item.quantidade * roundCents(item.precoUnitario)));
      const priceText = item.precoUnitario > 0 ? ` — ${formatBRL(subtotal)}` : '';
      lines.push(`• ${item.quantidade} ${item.unidade} × ${item.descricao} ${statusTag}${priceText}`);
    }
    lines.push('');
  }

  lines.push(`Total a comprar: *${formatBRL(summary.totalAComprar)}*`);
  if (summary.totalEstoqueDisponivel > 0) {
    lines.push(`Itens já disponíveis: ${formatBRL(summary.totalEstoqueDisponivel)}`);
  }
  lines.push(`Custo total estimado: *${formatBRL(summary.totalGeral)}*`);
  return lines.join('\n');
}

export function buildMaterialListPrintableHtml(list: MaterialListRecord): string {
  const summary = calculateMaterialListSummary(list.itens);
  const rows = list.itens
    .map((item) => {
      const subtotal = fromCents(Math.round(item.quantidade * roundCents(item.precoUnitario)));
      const status = item.jaDisponivel
        ? 'Já disponível'
        : item.adquirido
          ? 'Adquirido'
          : 'A comprar';
      return `<tr>
        <td>${escapeHtml(item.categoria)}</td>
        <td>${escapeHtml(item.descricao)}</td>
        <td class="num">${escapeHtml(`${item.quantidade} ${item.unidade}`)}</td>
        <td class="num">${escapeHtml(formatBRL(item.precoUnitario))}</td>
        <td class="num">${escapeHtml(formatBRL(subtotal))}</td>
        <td>${escapeHtml(status)}</td>
      </tr>`;
    })
    .join('');

  return `
    <div class="doc-header">
      <div>
        <h1 class="brand">Central Split Pro — Lista de Materiais</h1>
        <p class="sub">Organização de compras para instalação</p>
      </div>
      <span class="badge">${escapeHtml(new Date(list.atualizadoEm).toLocaleDateString('pt-BR'))}</span>
    </div>
    <div class="grid">
      <div class="box"><span class="label">Cliente / Serviço</span><span class="value">${escapeHtml(list.clienteOuServico || list.titulo || 'Não informado')}</span></div>
      <div class="box"><span class="label">Equipamento</span><span class="value">${escapeHtml([list.fabricante, list.modelo, list.capacidadeBtu].filter(Boolean).join(' · ') || 'Confirmar etiqueta')}</span></div>
      <div class="box"><span class="label">Comprimento estimado</span><span class="value">${escapeHtml(list.comprimentoEstimadoM ? `${list.comprimentoEstimadoM} m` : 'Não informado')}</span></div>
      <div class="box"><span class="label">Status de compras</span><span class="value">${summary.itensAdquiridos}/${summary.itensAComprar} itens adquiridos</span></div>
    </div>
    <h2>Itens da lista</h2>
    <table>
      <thead>
        <tr>
          <th>Categoria</th>
          <th>Descrição</th>
          <th class="num">Qtd.</th>
          <th class="num">Unit.</th>
          <th class="num">Subtotal</th>
          <th>Situação</th>
        </tr>
      </thead>
      <tbody>${rows || '<tr><td colspan="6">Nenhum material cadastrado.</td></tr>'}</tbody>
    </table>
    <div class="total-box">
      <div>
        <strong>Total a comprar</strong>
        <div class="sub">Já disponível em estoque: ${escapeHtml(formatBRL(summary.totalEstoqueDisponivel))} · Geral: ${escapeHtml(formatBRL(summary.totalGeral))}</div>
      </div>
      <div class="total-value">${escapeHtml(formatBRL(summary.totalAComprar))}</div>
    </div>
    <p class="note">Aviso: confirme bitolas de tubulação, seção de cabos e requisitos elétricos exclusivamente no manual oficial do modelo instalado e com profissional habilitado (ABNT NBR 5410 / NR-10).</p>
  `;
}
