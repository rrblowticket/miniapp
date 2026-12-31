export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function roundCents(value: number): number {
  return Math.round(value * 100);
}

export function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}

/**
 * Abre janela de impressão limpa (Salvar como PDF no navegador mobile/desktop)
 * sem dependências externas pesadas.
 */
export function openPrintableDocument(title: string, bodyHtml: string): boolean {
  if (typeof window === 'undefined') return false;
  const fullHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 24px;
      line-height: 1.45;
      font-size: 13px;
    }
    .doc-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 3px solid #091d30;
      padding-bottom: 14px;
      margin-bottom: 18px;
    }
    .brand { color: #091d30; font-size: 18px; font-weight: 800; margin: 0; }
    .sub { color: #475569; font-size: 11px; margin: 2px 0 0; }
    .badge {
      display: inline-block;
      background: #e0f2fe;
      color: #0369a1;
      border: 1px solid #7dd3fc;
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 11px;
      font-weight: 700;
    }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: #091d30; margin: 18px 0 8px; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; background: #f8fafc; }
    .label { display: block; font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700; }
    .value { font-size: 13px; font-weight: 600; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; font-size: 12px; }
    th { background: #091d30; color: #ffffff; font-weight: 700; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .total-box {
      margin-top: 14px;
      border: 2px solid #091d30;
      border-radius: 10px;
      padding: 12px 14px;
      background: #f0f9ff;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .total-value { font-size: 20px; font-weight: 800; color: #091d30; }
    .note {
      margin-top: 16px;
      font-size: 11px;
      color: #475569;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
    }
    .logo { max-height: 48px; max-width: 140px; object-fit: contain; }
    @media print {
      body { padding: 12px; }
      @page { size: A4; margin: 12mm; }
    }
  </style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`;

  const win = window.open('', '_blank', 'noopener,noreferrer');
  if (!win) return false;
  win.document.open();
  win.document.write(fullHtml);
  win.document.close();
  win.focus();
  setTimeout(() => {
    try {
      win.print();
    } catch {
      // Usuário pode acionar impressão manualmente
    }
  }, 250);
  return true;
}

export function buildManualWhatsAppUrl(phone: string | undefined, message: string): string {
  const digits = (phone ?? '').replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  if (digits.length >= 10) {
    const normalized = digits.startsWith('55') ? digits : `55${digits}`;
    return `https://wa.me/${normalized}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
