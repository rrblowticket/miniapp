import { describe, expect, it } from 'vitest';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { ERROR_CODES } from '../data/error-codes';
import {
  APPROVED_INSTALLATION_RECORDS,
  getApprovedInstallationSpecs,
  INSTALLATION_BRAND_PORTALS,
  UNAVAILABLE_SPEC_MESSAGE,
} from '../data/installations';
import { getStorageKeyForUser, validateBackupPayload } from '../services/storage';
import {
  getAuthorizedCommercialCards,
  getAuthorizedCommercialErrorCodes,
} from '../utils/calculations';
import {
  addMonthsToIsoDate,
  buildDefaultMaintenanceMessage,
  classifyMaintenanceReminder,
} from '../utils/reminders';

describe('Fases 07 & 08 — Meus Atendimentos, Storage Isolado e Volta Programada', () => {
  it('isola chaves de armazenamento local por userId autenticado', () => {
    const k1 = getStorageKeyForUser('user-abc-123');
    const k2 = getStorageKeyForUser('user-xyz-999');
    expect(k1).not.toBe(k2);
    expect(k1).toContain('user-abc-123');
    expect(k2).toContain('user-xyz-999');
  });

  it('migra serviceRecords legados para serviceJobs ao validar backup v2', () => {
    const restored = validateBackupPayload(
      JSON.stringify({
        serviceRecords: [
          {
            id: 'os-1',
            data: '28/12/2026',
            cliente: 'Cliente Legado',
            fabricante: 'LG',
            modelo: 'Dual',
            codigoExibido: 'CH05',
            sintoma: 'Não gela',
            observacoes: 'Retornar',
            status: 'Em análise',
          },
        ],
      })
    );
    expect(restored).not.toBeNull();
    expect(restored?.serviceJobs.length).toBe(1);
    expect(restored?.serviceJobs[0].clienteNome).toBe('Cliente Legado');
    expect(restored?.serviceJobs[0].status).toBe('Em andamento');
  });

  it('classifica lembretes de Volta Programada em vencido, próximo e futuro', () => {
    expect(classifyMaintenanceReminder('2026-12-20', '2026-12-30').urgency).toBe('vencido');
    expect(classifyMaintenanceReminder('2027-01-10', '2026-12-30').urgency).toBe('proximo');
    expect(classifyMaintenanceReminder('2027-06-30', '2026-12-30').urgency).toBe('futuro');
    expect(addMonthsToIsoDate('2026-12-15', 6)).toBe('2027-06-15');
    expect(
      buildDefaultMaintenanceMessage({
        clienteNome: 'Maria',
        equipamentoResumo: 'LG 12k',
        ultimaManutencaoIso: '2026-06-01',
        proximaDataIso: '2026-12-01',
      })
    ).toContain('Maria');
  });
});

describe('Governança Técnica — Isolamento Físico no Frontend', () => {
  it('garante que o frontend contém apenas fichas e códigos seguros documentados', () => {
    const cards = getAuthorizedCommercialCards(KNOWLEDGE_CARDS);
    expect(cards.length).toBe(KNOWLEDGE_CARDS.length);
    expect(cards.every((c) => !c.bloqueadoOperacional)).toBe(true);

    const codes = getAuthorizedCommercialErrorCodes(ERROR_CODES);
    expect(codes.length).toBe(ERROR_CODES.length);
    expect(codes.every((c) => c.statusRevisao === 'DOCUMENTADO')).toBe(true);
  });

  it('mantém registros de instalação aprovados vazios no frontend e preserva os 6 portais oficiais', () => {
    expect(INSTALLATION_BRAND_PORTALS.length).toBe(6);
    expect(APPROVED_INSTALLATION_RECORDS.length).toBe(0);
    expect(UNAVAILABLE_SPEC_MESSAGE).toBe(
      'Especificação não disponível. Consulte o manual oficial do modelo.'
    );
    expect(
      getApprovedInstallationSpecs({
        id: 't1',
        fabricanteId: 'lg',
        fabricanteNome: 'LG',
        linha: 'L1',
        modeloEvaporadora: 'EV',
        modeloCondensadora: 'CD',
        capacidadeBtu: 12000,
        tensaoNominal: '220V',
        tecnologia: 'Inverter',
        fluidoRefrigerante: 'R-32',
        specs: null,
        referenciaId: 'ref-lg-manuais-sistema',
        manualUrl: 'https://www.lg.com/br/suporte/manuais-sistema/',
        edicaoManual: 'Portal',
        paginaReferencia: 'P.1',
        dataConsulta: '2026-12-30',
        statusRevisao: 'Pendente de revisão',
      })
    ).toBeNull();
  });
});
