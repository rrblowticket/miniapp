import { fromCents, roundCents } from './printPdf';

export interface PricingInput {
  maoDeObra: number;
  materiais: number;
  consumiveis: number;
  deslocamento: number;
  tempoEstimadoHoras: number;
  ajudante: number;
  custosIndiretos: number;
  despesasAdicionais: number;
  taxaRecebimentoPct: number;
  tributosPct: number;
  margemDesejadaPct: number;
  descontoPct: number;
}

export interface PricingCompositionItem {
  label: string;
  valor: number;
  percentualDoPreco: number;
}

export type PricingResult =
  | {
      valid: false;
      error: string;
    }
  | {
      valid: true;
      custoTotalEstimado: number;
      precoCalculado: number;
      valorDesconto: number;
      precoFinal: number;
      encargosReceitaSemDesconto: number;
      encargosReceitaFinal: number;
      resultadoSemDesconto: number;
      resultadoFinanceiroEstimado: number;
      impactoDescontoNoResultado: number;
      /** Lucro líquido estimado dividido pelo preço final de venda (%). */
      margemSobreVendaPct: number;
      /** Acréscimo percentual sobre o custo total (markup sobre o custo %). */
      acrescimoSobreCustoPct: number;
      retornoPorHoraEstimado: number | null;
      composicao: PricingCompositionItem[];
    };

function nonNeg(value: number): number | null {
  if (!Number.isFinite(value) || value < 0) return null;
  return value;
}

/**
 * Calculadora profissional de precificação de serviços.
 * Diferencia explicitamente margem sobre o preço de venda e markup (acréscimo) sobre o custo.
 *
 * Fórmula de margem sobre a venda considerando taxas percentuais sobre a receita:
 *   Preço = Custos fixos do serviço / (1 - margem desejada - taxas incidentes sobre a receita)
 *
 * `tempoEstimadoHoras` não é somado ao custo fixo para evitar contabilização duplicada com mão de obra.
 * Os valores são estimativas gerenciais e não garantem lucro nem representam preço universal de mercado.
 */
export function calculateServicePricing(input: PricingInput): PricingResult {
  const fields = {
    maoDeObra: nonNeg(input.maoDeObra),
    materiais: nonNeg(input.materiais),
    consumiveis: nonNeg(input.consumiveis),
    deslocamento: nonNeg(input.deslocamento),
    tempoEstimadoHoras: nonNeg(input.tempoEstimadoHoras),
    ajudante: nonNeg(input.ajudante),
    custosIndiretos: nonNeg(input.custosIndiretos),
    despesasAdicionais: nonNeg(input.despesasAdicionais),
    taxaRecebimentoPct: nonNeg(input.taxaRecebimentoPct),
    tributosPct: nonNeg(input.tributosPct),
    margemDesejadaPct: nonNeg(input.margemDesejadaPct),
    descontoPct: nonNeg(input.descontoPct),
  };

  for (const [key, val] of Object.entries(fields)) {
    if (val === null) {
      return { valid: false, error: `Valor inválido ou negativo no campo "${key}".` };
    }
  }

  const taxaPct = fields.taxaRecebimentoPct!;
  const tributosPct = fields.tributosPct!;
  const margemPct = fields.margemDesejadaPct!;
  const descontoPct = fields.descontoPct!;

  if (descontoPct >= 100) {
    return { valid: false, error: 'O desconto deve ser inferior a 100%.' };
  }

  const somaPercentuaisReceita = margemPct + taxaPct + tributosPct;
  const denominador = 1 - somaPercentuaisReceita / 100;

  if (denominador <= 0.0001) {
    return {
      valid: false,
      error:
        'A soma de margem desejada, taxas de recebimento e tributos deve ser inferior a 100%.',
    };
  }

  const custosCents =
    roundCents(fields.maoDeObra!) +
    roundCents(fields.materiais!) +
    roundCents(fields.consumiveis!) +
    roundCents(fields.deslocamento!) +
    roundCents(fields.ajudante!) +
    roundCents(fields.custosIndiretos!) +
    roundCents(fields.despesasAdicionais!);

  const precoCalculadoCents = Math.round(custosCents / denominador);
  const valorDescontoCents = Math.round(precoCalculadoCents * (descontoPct / 100));
  const precoFinalCents = precoCalculadoCents - valorDescontoCents;

  const pctEncargos = (taxaPct + tributosPct) / 100;
  const encargosSemDescontoCents = Math.round(precoCalculadoCents * pctEncargos);
  const encargosFinalCents = Math.round(precoFinalCents * pctEncargos);

  const resultadoSemDescontoCents = precoCalculadoCents - custosCents - encargosSemDescontoCents;
  const resultadoFinalCents = precoFinalCents - custosCents - encargosFinalCents;
  const impactoDescontoCents = resultadoSemDescontoCents - resultadoFinalCents;

  const margemSobreVendaPct =
    precoFinalCents > 0 ? Math.round((resultadoFinalCents / precoFinalCents) * 10000) / 100 : 0;

  const acrescimoSobreCustoPct =
    custosCents > 0
      ? Math.round(((precoFinalCents - custosCents) / custosCents) * 10000) / 100
      : 0;

  const horas = fields.tempoEstimadoHoras!;
  const retornoPorHoraEstimado =
    horas > 0 ? fromCents(Math.round(resultadoFinalCents / horas)) : null;

  const pctOfFinal = (cents: number) =>
    precoFinalCents > 0 ? Math.round((cents / precoFinalCents) * 10000) / 100 : 0;

  const composicao: PricingCompositionItem[] = [
    {
      label: 'Custos fixos do serviço',
      valor: fromCents(custosCents),
      percentualDoPreco: pctOfFinal(custosCents),
    },
    {
      label: 'Taxas e tributos sobre receita',
      valor: fromCents(encargosFinalCents),
      percentualDoPreco: pctOfFinal(encargosFinalCents),
    },
    {
      label: 'Resultado financeiro estimado',
      valor: fromCents(resultadoFinalCents),
      percentualDoPreco: pctOfFinal(resultadoFinalCents),
    },
  ];

  return {
    valid: true,
    custoTotalEstimado: fromCents(custosCents),
    precoCalculado: fromCents(precoCalculadoCents),
    valorDesconto: fromCents(valorDescontoCents),
    precoFinal: fromCents(precoFinalCents),
    encargosReceitaSemDesconto: fromCents(encargosSemDescontoCents),
    encargosReceitaFinal: fromCents(encargosFinalCents),
    resultadoSemDesconto: fromCents(resultadoSemDescontoCents),
    resultadoFinanceiroEstimado: fromCents(resultadoFinalCents),
    impactoDescontoNoResultado: fromCents(impactoDescontoCents),
    margemSobreVendaPct,
    acrescimoSobreCustoPct,
    retornoPorHoraEstimado,
    composicao,
  };
}
