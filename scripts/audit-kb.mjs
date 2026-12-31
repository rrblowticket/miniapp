import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const refsText = read('src/data/references/index.ts');
const cardsText = read('src/data/diagnostics/index.ts');
const codesText = read('src/data/error-codes/index.ts');
const installationsPath = path.join(root, 'src/data/installations/index.ts');
const installationsText = fs.existsSync(installationsPath)
  ? fs.readFileSync(installationsPath, 'utf8')
  : '';

const refIds = [...refsText.matchAll(/id:\s*'(ref-[^']+)'/g)].map((m) => m[1]);
const refSet = new Set(refIds);

const cardIds = [...cardsText.matchAll(/id:\s*'(diag-[^']+)'/g)].map((m) => m[1]);
const codeIds = [...codesText.matchAll(/id:\s*'([a-z]{2,3}-[^']+)'/g)].map((m) => m[1]);
const instIds = [...installationsText.matchAll(/id:\s*'(inst-[^']+)'/g)].map((m) => m[1]);

const errors = [];
const warnings = [];

// 1. Duplicidades
const checkDup = (label, list) => {
  const seen = new Set();
  for (const id of list) {
    if (seen.has(id)) errors.push(`ID duplicado em ${label}: ${id}`);
    seen.add(id);
  }
};
checkDup('references', refIds);
checkDup('diagnostics', cardIds);
checkDup('error-codes', codeIds);
checkDup('installations', instIds);

// 2. Referências inexistentes
for (const [fileLabel, text] of [
  ['diagnostics', cardsText],
  ['error-codes', codesText],
]) {
  for (const m of text.matchAll(/referenciasIds:\s*\[([^\]]*)\]/g)) {
    const ids = [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
    if (ids.length === 0) errors.push(`Registro sem referência em ${fileLabel}`);
    for (const id of ids) {
      if (!refSet.has(id)) errors.push(`Referência inexistente (${id}) em ${fileLabel}`);
    }
  }
}

for (const m of installationsText.matchAll(/referenciaId:\s*'([^']+)'/g)) {
  if (!refSet.has(m[1])) errors.push(`Referência inexistente (${m[1]}) em installations`);
}

// 3. Proibição de aprovação técnica fictícia sem revisão real
if (cardsText.includes("'APROVADO PARA PUBLICAÇÃO'") || codesText.includes("'APROVADO PARA PUBLICAÇÃO'")) {
  errors.push('Encontrado status APROVADO PARA PUBLICAÇÃO sem registro formal de revisão humana.');
}
if (installationsText.includes("statusRevisao: 'Aprovado por especialista'")) {
  errors.push('Encontrado registro de instalação marcado como Aprovado por especialista sem fluxo de revisão real.');
}

// 4. Verificação de valores universais proibidos na base pública
const forbidden = ['ELECTRICAL_TABLE', '300–320 V DC', '500 microns', '10–60 V', '±5%'];
for (const token of forbidden) {
  if (cardsText.includes(token) || installationsText.includes(token)) {
    errors.push(`Valor universal proibido encontrado: "${token}"`);
  }
}

// 5. Contagem real de status
const docCards = (cardsText.match(/statusRevisao:\s*'DOCUMENTADO'/g) || []).length;
const pendingCards = (cardsText.match(/statusRevisao:\s*'PENDENTE DE REVISÃO TÉCNICA'/g) || []).length;
const blockedCards = (cardsText.match(/bloqueadoOperacional:\s*true/g) || []).length;

const docCodes = (codesText.match(/statusRevisao:\s*'DOCUMENTADO'/g) || []).length;
const pendingCodes = (codesText.match(/statusRevisao:\s*'PENDENTE DE REVISÃO TÉCNICA'/g) || []).length;

const instIdentified = (installationsText.match(/statusRevisao:\s*'Fonte documental identificada'/g) || []).length;
const instPending = (installationsText.match(/statusRevisao:\s*'Pendente de revisão técnica'/g) || []).length;

console.log('=== AUDITORIA DA BASE CENTRAL SPLIT PRO 3.0 ===');
console.log(`Referências oficiais: ${refIds.length}`);
console.log(`Fichas (diagnósticos): ${cardIds.length} (Documentadas: ${docCards} | Pendentes: ${pendingCards} | Bloqueadas operacionalmente: ${blockedCards})`);
console.log(`Códigos de falha: ${codeIds.length} (Documentados: ${docCodes} | Pendentes: ${pendingCodes})`);
console.log(`Instalação (equipamentos): ${instIds.length} (Fonte identificada: ${instIdentified} | Pendentes: ${instPending})`);

if (warnings.length) {
  console.log('\nAvisos:', warnings);
}

if (errors.length > 0) {
  console.error('\nERROS ENCONTRADOS:');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}

console.log('\nSTATUS: OK — 0 erros de integridade ou segurança documental.');
