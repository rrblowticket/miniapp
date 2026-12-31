import { describe, expect, it } from 'vitest';
import { APPROVED_INSTALLATION_RECORDS, UNAVAILABLE_SPEC_MESSAGE } from '../data/installations';
import type { InstallationRecord } from '../types/installation';
import {
  buildMaterialListPrintableHtml,
  calculateMaterialListSummary,
  formatMaterialListWhatsApp,
  importMaterialsFromApprovedSpec,
} from '../utils/materials';
import { calculateServicePricing } from '../utils/pricing';
import {
  buildQuotationPrintableHtml,
  calculateQuotationTotal,
  createQuotation,
  duplicateQuotation,
  formatQuotationClipboard,
  updateQuotationStatus,
} from '../utils/quotation';

const SAMPLE_UNAPPROVED_FIXTURE: InstallationRecord = {
  id: 'inst-fixture-unapproved',
  fabricanteId: 'lg',
  fabricanteNome: 'LG',
  linha: 'Fixture Não Aprovada',
  modeloEvaporadora: 'EV-FIXTURE',
  modeloCondensadora: 'CD-FIXTURE',
  capacidadeBtu: 12000,
  tensaoNominal: '220V',
  tecnologia: 'Inverter',
  fluidoRefrigerante: 'Confirmar etiqueta',
  specs: null,
  referenciaId: 'ref-lg-manuais-sistema',
  manualUrl: 'https://www.lg.com/br/suporte/manuais-sistema/',
  edicaoManual: 'Portal ativo',
  paginaReferencia: 'Seção Instalação',
  dataConsulta: '2026-12-30',
  statusRevisao: 'Pendente de revisão',
};

describe('Fase 04 — Lista de Materiais', () => {
  it('calcula subtotais por categoria, estoque disponível e total a comprar em centavos', () => {
    const summary = calculateMaterialListSummary([
      {
        id: '1',
        categoria: 'Tubulações',
        descricao: 'Tubo cobre',
        unidade: 'm',
        quantidade: 3,
        precoUnitario: 33.33,
        jaDisponivel: false,
        adquirido: true,
      },
      {
        id: '2',
        categoria: 'Suportes',
        descricao: 'Par suporte',
        unidade: 'par',
        quantidade: 1,
        precoUnitario: 85.5,
        jaDisponivel: true,
        adquirido: false,
      },
      {
        id: '3',
        categoria: 'Drenagem',
        descricao: 'Mangueira dreno',
        unidade: 'm',
        quantidade: 4,
        precoUnitario: 5.25,
        jaDisponivel: false,
        adquirido: false,
      },
    ]);

    expect(summary.subtotalsByCategory['Tubulações']).toBe(99.99);
    expect(summary.subtotalsByCategory['Suportes']).toBe(85.5);
    expect(summary.subtotalsByCategory['Drenagem']).toBe(21);
    expect(summary.totalEstoqueDisponivel).toBe(85.5);
    expect(summary.totalAComprar).toBe(120.99);
    expect(summary.totalGeral).toBe(206.49);
    expect(summary.itensAComprar).toBe(2);
    expect(summary.itensAdquiridos).toBe(1);
    expect(summary.itensDisponiveis).toBe(1);
  });

  it('bloqueia importação automática de especificação não aprovada e não empacota pendentes no frontend', () => {
    expect(APPROVED_INSTALLATION_RECORDS).toEqual([]);
    const res = importMaterialsFromApprovedSpec(SAMPLE_UNAPPROVED_FIXTURE, 5);
    expect(res.allowed).toBe(false);
    if (!res.allowed) {
      expect(res.message).toBe(UNAVAILABLE_SPEC_MESSAGE);
    }
  });

  it('importa materiais apenas quando fixture está formalmente aprovada por especialista', () => {
    const approvedFixture: InstallationRecord = {
      ...SAMPLE_UNAPPROVED_FIXTURE,
      statusRevisao: 'Aprovado',
      revisadoPor: 'Eng. Fixture Teste',
      dataAprovacao: '2026-12-30',
      specs: {
        tubulacaoLiquido: '1/4" (fixture)',
        tubulacaoGas: '3/8" (fixture)',
        espessuraTubulacao: '0,8 mm (fixture)',
        requisitosFlangeamento: 'Conforme manual (fixture)',
        torqueEspecificado: 'Torquímetro calibrado (fixture)',
        limitesComprimentoLinha: 'Conforme manual (fixture)',
        limiteDesnivel: 'Conforme manual (fixture)',
        afastamentosVentilacao: 'Conforme manual (fixture)',
        requisitosInfraEletrica: 'Conforme manual e NBR 5410 (fixture)',
      },
    };
    const res = importMaterialsFromApprovedSpec(approvedFixture, 4);
    expect(res.allowed).toBe(true);
    if (res.allowed) {
      expect(res.items.length).toBe(3);
      expect(res.items.every((i) => i.origemSpecAprovada)).toBe(true);
    }
  });

  it('formata mensagem para WhatsApp e HTML imprimível PDF', () => {
    const list = {
      id: 'ml-1',
      titulo: 'Instalação Sala',
      clienteOuServico: 'Cliente Teste',
      fabricante: 'LG',
      modelo: 'Modelo Teste',
      capacidadeBtu: '12.000 BTU/h',
      comprimentoEstimadoM: 4,
      itens: [
        {
          id: 'i1',
          categoria: 'Consumíveis' as const,
          descricao: 'Fita PVC',
          unidade: 'un',
          quantidade: 2,
          precoUnitario: 12,
          jaDisponivel: false,
          adquirido: false,
        },
      ],
      atualizadoEm: '2026-12-30T12:00:00.000Z',
    };
    expect(formatMaterialListWhatsApp(list)).toContain('Total a comprar');
    const html = buildMaterialListPrintableHtml(list);
    expect(html).toContain('Central Split Pro — Lista de Materiais');
    expect(html).toContain('Fita PVC');
  });
});

describe('Fase 05 — Calculadora de Precificação', () => {
  it('aplica exatamente a fórmula Custos / (1 - margem - taxas) e diferencia markup', () => {
    const res = calculateServicePricing({
      maoDeObra: 300,
      materiais: 200,
      consumiveis: 50,
      deslocamento: 50,
      tempoEstimadoHoras: 4,
      ajudante: 0,
      custosIndiretos: 0,
      despesasAdicionais: 0,
      taxaRecebimentoPct: 5,
      tributosPct: 5,
      margemDesejadaPct: 20,
      descontoPct: 0,
    });

    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.custoTotalEstimado).toBe(600);
      expect(res.precoCalculado).toBe(857.14);
      expect(res.precoFinal).toBe(857.14);
      expect(res.margemSobreVendaPct).toBeCloseTo(20, 1);
      expect(res.acrescimoSobreCustoPct).toBeCloseTo(42.86, 1);
      expect(res.retornoPorHoraEstimado).toBeGreaterThan(40);
    }
  });

  it('rejeita denominador inválido quando margem + taxas + tributos >= 100%', () => {
    const res = calculateServicePricing({
      maoDeObra: 100,
      materiais: 0,
      consumiveis: 0,
      deslocamento: 0,
      tempoEstimadoHoras: 2,
      ajudante: 0,
      custosIndiretos: 0,
      despesasAdicionais: 0,
      taxaRecebimentoPct: 10,
      tributosPct: 20,
      margemDesejadaPct: 70,
      descontoPct: 0,
    });
    expect(res.valid).toBe(false);
  });

  it('rejeita custos negativos e desconto >= 100%', () => {
    const neg = calculateServicePricing({
      maoDeObra: -50,
      materiais: 0,
      consumiveis: 0,
      deslocamento: 0,
      tempoEstimadoHoras: 1,
      ajudante: 0,
      custosIndiretos: 0,
      despesasAdicionais: 0,
      taxaRecebimentoPct: 0,
      tributosPct: 0,
      margemDesejadaPct: 10,
      descontoPct: 0,
    });
    expect(neg.valid).toBe(false);

    const disc = calculateServicePricing({
      maoDeObra: 100,
      materiais: 0,
      consumiveis: 0,
      deslocamento: 0,
      tempoEstimadoHoras: 1,
      ajudante: 0,
      custosIndiretos: 0,
      despesasAdicionais: 0,
      taxaRecebimentoPct: 0,
      tributosPct: 0,
      margemDesejadaPct: 10,
      descontoPct: 100,
    });
    expect(disc.valid).toBe(false);
  });

  it('calcula impacto do desconto no resultado financeiro estimado', () => {
    const res = calculateServicePricing({
      maoDeObra: 500,
      materiais: 0,
      consumiveis: 0,
      deslocamento: 0,
      tempoEstimadoHoras: 2,
      ajudante: 0,
      custosIndiretos: 0,
      despesasAdicionais: 0,
      taxaRecebimentoPct: 5,
      tributosPct: 0,
      margemDesejadaPct: 25,
      descontoPct: 10,
    });
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.valorDesconto).toBeGreaterThan(0);
      expect(res.precoFinal).toBeLessThan(res.precoCalculado);
      expect(res.impactoDescontoNoResultado).toBeGreaterThan(0);
      expect(res.resultadoFinanceiroEstimado).toBeLessThan(res.resultadoSemDesconto);
    }
  });
});

describe('Fase 06 — Gerador de Orçamento', () => {
  it('cria, duplica, atualiza status e explicita aceite manual sem validade certificada', () => {
    expect(
      calculateQuotationTotal({
        valorMateriais: 200,
        valorMaoDeObra: 400,
        valorServicosAdicionais: 50,
        desconto: 30,
      })
    ).toBe(620);

    const q = createQuotation({
      status: 'Rascunho',
      tecnicoNome: 'Técnico Demo',
      contato: '11 99999-0000',
      clienteNome: 'Cliente A',
      equipamentoIdentificacao: 'Split 12k',
      descricaoServico: 'Instalação',
      materiaisIncluidos: 'Kit básico',
      valorMateriais: 200,
      valorMaoDeObra: 400,
      valorServicosAdicionais: 0,
      desconto: 0,
      prazoEstimado: '1 dia',
      validadeProposta: '7 dias',
      condicoesPagamento: 'PIX',
      observacoes: '',
      itensNaoIncluidos: 'Alvenaria',
      itens: [],
    });

    expect(q.valorTotal).toBe(600);
    expect(q.aceiteManualRegistradoEm).toBeUndefined();

    const accepted = updateQuotationStatus(q, 'Aceito');
    expect(accepted.status).toBe('Aceito');
    expect(accepted.aceiteManualRegistradoEm).toBeDefined();

    const dup = duplicateQuotation(accepted);
    expect(dup.id).not.toBe(accepted.id);
    expect(dup.status).toBe('Rascunho');
    expect(dup.aceiteManualRegistradoEm).toBeUndefined();

    const clip = formatQuotationClipboard(accepted);
    expect(clip).toContain('Cliente A');
    const html = buildQuotationPrintableHtml(accepted);
    expect(html).toContain('não constitui assinatura eletrônica certificada');
  });
});
