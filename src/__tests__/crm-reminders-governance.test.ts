import { describe, expect, it } from 'vitest';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { ERROR_CODES } from '../data/error-codes';
import {
  getApprovedInstallationSpecs,
  INSTALLATION_RECORDS,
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

describe('Governança Técnica — Conteúdo Pendente Bloqueado', () => {
  it('exclui fichas e códigos pendentes/bloqueados da área comercial', () => {
    const cards = getAuthorizedCommercialCards(KNOWLEDGE_CARDS);
    expect(cards.every((c) => !c.bloqueadoOperacional)).toBe(true);
    expect(
      cards.every(
        (c) =>
          c.statusRevisao === 'DOCUMENTADO' || c.statusRevisao === 'APROVADO PARA PUBLICAÇÃO'
      )
    ).toBe(true);
    expect(cards.length).toBeLessThan(KNOWLEDGE_CARDS.length);

    const codes = getAuthorizedCommercialErrorCodes(ERROR_CODES);
    expect(
      codes.every(
        (c) =>
          c.statusRevisao === 'DOCUMENTADO' || c.statusRevisao === 'APROVADO PARA PUBLICAÇÃO'
      )
    ).toBe(true);
    expect(codes.length).toBeLessThan(ERROR_CODES.length);
  });

  it('mantém todas as especificações de instalação como não disponíveis até aprovação real', () => {
    expect(INSTALLATION_RECORDS.length).toBeGreaterThanOrEqual(6);
    for (const rec of INSTALLATION_RECORDS) {
      expect(getApprovedInstallationSpecs(rec)).toBeNull();
    }
    expect(UNAVAILABLE_SPEC_MESSAGE).toBe(
      'Especificação não disponível. Consulte o manual oficial do modelo.'
    );
  });
});
