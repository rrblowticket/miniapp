import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const refsText = read('src/data/references/index.ts');
const pubCardsText = read('src/data/diagnostics/index.ts');
const pubCodesText = read('src/data/error-codes/index.ts');
const pubInstallsText = read('src/data/installations/index.ts');
const pendingCatalogPath = path.join(root, 'server/data/pendingCatalog.ts');
const pendingText = fs.existsSync(pendingCatalogPath)
  ? fs.readFileSync(pendingCatalogPath, 'utf8')
  : '';

const refIds = [...refsText.matchAll(/"?id"?:\s*['"](ref-[^'"]+)['"]/g)].map((m) => m[1]);
const refSet = new Set(refIds);

const extractIds = (text, re) => [...text.matchAll(re)].map((m) => m[1]);

const pendingCardsSection = pendingText.split('export const PENDING_ERROR_CODES')[0] ?? '';
const pendingCodesSection =
  (pendingText.split('export const PENDING_ERROR_CODES')[1] ?? '').split(
    'export const PENDING_INSTALLATION_RECORDS'
  )[0] ?? '';
const pendingInstallsSection =
  pendingText.split('export const PENDING_INSTALLATION_RECORDS')[1] ?? '';

const pubCardIds = extractIds(pubCardsText, /"id":\s*"(diag-[^"]+)"/g);
const pubCodeIds = extractIds(pubCodesText, /"id":\s*"([a-z]{2,3}-[^"]+)"/g);
const pendingCardIds = extractIds(pendingCardsSection, /"id":\s*"(diag-[^"]+)"/g);
const pendingCodeIds = extractIds(pendingCodesSection, /"id":\s*"([a-z]{2,3}-[^"]+)"/g);
const pendingInstIds = extractIds(pendingInstallsSection, /"id":\s*"(inst-[^"]+)"/g);

const errors = [];

// 1. Proibir vazamento de registros pendentes ou aprovações artificiais em src/data/
const forbiddenInPublicData = [
  'PENDENTE DE REVISÃO TÉCNICA',
  'Pendente de revisão técnica',
  'Pendente de revisão',
  'RASCUNHO',
  'Rascunho',
  'Fonte documental identificada',
  '"bloqueadoOperacional": true',
  'bloqueadoOperacional: true',
  'APROVADO PARA PUBLICAÇÃO',
];

for (const [label, text] of [
  ['src/data/diagnostics/index.ts', pubCardsText],
  ['src/data/error-codes/index.ts', pubCodesText],
]) {
  for (const token of forbiddenInPublicData) {
    if (text.includes(token)) {
      errors.push(`Vazamento proibido no bundle público (${label}): "${token}"`);
    }
  }
}

for (const token of [
  'PENDENTE DE REVISÃO TÉCNICA',
  'Pendente de revisão',
  'Fonte documental identificada',
  'Rascunho',
  "statusRevisao: 'Aprovado'",
  "statusRevisao: 'Aprovado por especialista'",
]) {
  if (pubInstallsText.includes(token)) {
    errors.push(`Vazamento proibido em src/data/installations/index.ts: "${token}"`);
  }
}

// 2. Duplicidades globais
const checkDup = (label, list) => {
  const seen = new Set();
  for (const id of list) {
    if (seen.has(id)) errors.push(`ID duplicado em ${label}: ${id}`);
    seen.add(id);
  }
};
checkDup('references', refIds);
checkDup('diagnostics (público + servidor)', [...pubCardIds, ...pendingCardIds]);
checkDup('error-codes (público + servidor)', [...pubCodeIds, ...pendingCodeIds]);
checkDup('installations (servidor)', pendingInstIds);

// 3. Validar existência de referências oficiais em público e servidor
for (const [fileLabel, text] of [
  ['src/data/diagnostics', pubCardsText],
  ['src/data/error-codes', pubCodesText],
  ['server/data/pendingCatalog', pendingText],
]) {
  for (const m of text.matchAll(/"?referenciasIds"?:\s*\[([^\]]*)\]/g)) {
    const ids = [...m[1].matchAll(/['"]([^'"]+)['"]/g)].map((x) => x[1]);
    if (ids.length === 0) errors.push(`Registro sem referência em ${fileLabel}`);
    for (const id of ids) {
      if (!refSet.has(id)) errors.push(`Referência inexistente (${id}) em ${fileLabel}`);
    }
  }
}
for (const m of pendingText.matchAll(/"referenciaId":\s*"([^"]+)"/g)) {
  if (!refSet.has(m[1])) errors.push(`Referência inexistente (${m[1]}) em instalações`);
}

// 4. Proibição de valores universais inventados
const forbiddenTech = ['ELECTRICAL_TABLE', '300–320 V DC', '500 microns', '10–60 V', '±5%'];
for (const token of forbiddenTech) {
  if (pubCardsText.includes(token) || pubInstallsText.includes(token) || pendingText.includes(token)) {
    errors.push(`Valor universal proibido encontrado: "${token}"`);
  }
}

// 5. Proibição de aprovação técnica artificial no catálogo pendente do servidor
if (pendingText.includes('"APROVADO PARA PUBLICAÇÃO"') || pendingText.includes('"statusRevisao": "Aprovado"')) {
  errors.push('Encontrado status aprovado artificialmente em server/data/pendingCatalog.ts');
}

console.log('=== AUDITORIA DA BASE CENTRAL SPLIT PRO 3.0 (ISOLADA) ===');
console.log(`Referências oficiais: ${refIds.length}`);
console.log(`Fichas (diagnósticos): ${pubCardIds.length + pendingCardIds.length} (Público seguro: ${pubCardIds.length} | Isolado no servidor: ${pendingCardIds.length})`);
console.log(`Códigos de falha: ${pubCodeIds.length + pendingCodeIds.length} (Público seguro: ${pubCodeIds.length} | Isolado no servidor: ${pendingCodeIds.length})`);
console.log(`Instalação (equipamentos): ${pendingInstIds.length} (Público aprovado: 0 | Isolado no servidor: ${pendingInstIds.length})`);

if (errors.length > 0) {
  console.error('\nERROS ENCONTRADOS:');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}

console.log('\nSTATUS: OK — 0 erros e 0 vazamentos de registros pendentes no bundle público.');
