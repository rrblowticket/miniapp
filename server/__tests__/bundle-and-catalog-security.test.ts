import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getAllPendingCatalogItems,
  PENDING_DIAGNOSTIC_CARDS,
  PENDING_ERROR_CODES,
  PENDING_INSTALLATION_RECORDS,
} from '../data/pendingCatalog.js';

describe('Fase 07 & 09 — Isolamento Físico do Catálogo e Segurança do Bundle dist/', () => {
  it('preserva integralmente os 43 registros pendentes exclusivamente no servidor', () => {
    expect(PENDING_DIAGNOSTIC_CARDS.length).toBe(7);
    expect(PENDING_ERROR_CODES.length).toBe(28);
    expect(PENDING_INSTALLATION_RECORDS.length).toBe(8);
    expect(getAllPendingCatalogItems().length).toBe(43);
  });

  it('comprova que o bundle compilado dist/ não contém segredos, código simulado nem IDs de registros pendentes', () => {
    const assetsDir = path.join(process.cwd(), 'dist', 'assets');
    if (!fs.existsSync(assetsDir)) {
      throw new Error('dist/assets não encontrado. Execute npm run build antes de npm test.');
    }

    const jsFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
    expect(jsFiles.length).toBeGreaterThan(0);

    // Todos os IDs reais dos 43 registros isolados no servidor
    const pendingIds = getAllPendingCatalogItems().map((item) => item.entityId);

    const forbiddenTokens = [
      'SUPABASE_SECRET_KEY',
      'SUPABASE_SERVICE_ROLE_KEY',
      'SUPABASE_ACCESS_TOKEN',
      'KIWIFY_WEBHOOK_TOKEN',
      'createSupabaseServiceClient',
      'InMemoryCommerceRepository',
      'ReviewAdminPage',
      'pendingCatalog',
      ...pendingIds,
    ];

    // Qualquer chave secreta real (sb_secret_<valor>) no bundle falha imediatamente;
    // o prefixo literal isolado `startsWith("sb_secret_")` vem do próprio SDK @supabase/supabase-js.
    const realSecretKeyPattern = /sb_secret_[A-Za-z0-9_-]{8,}/;

    for (const file of jsFiles) {
      const content = fs.readFileSync(path.join(assetsDir, file), 'utf8');
      for (const token of forbiddenTokens) {
        expect(content, `Token/registro proibido "${token}" encontrado em dist/assets/${file}`).not.toContain(
          token
        );
      }
      expect(
        content,
        `Chave secreta real (sb_secret_<valor>) encontrada em dist/assets/${file}`
      ).not.toMatch(realSecretKeyPattern);
    }
  });
});
