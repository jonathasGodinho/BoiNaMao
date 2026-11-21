export interface ReportConfig {
  readonly title: string;
  readonly eyebrow?: string;
  readonly subtitle?: string;
  readonly lines?: readonly string[];
  readonly columns?: readonly string[];
  readonly rows?: readonly (readonly string[])[];
  readonly filename?: string;
}

const escapeHtml = (value: string): string => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const escapeCsv = (value: string): string => `"${value.replace(/"/g, '""')}"`;

const flattenValue = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(flattenValue).join(', ');
  if (typeof value === 'object') return Object.values(value as Record<string, unknown>).map(flattenValue).join(' ');
  return String(value);
};

export const recordsToReport = (
  records: readonly unknown[],
  columns?: readonly string[],
): { readonly columns: readonly string[]; readonly rows: readonly (readonly string[])[] } => {
  const safeColumns = columns ?? (records.length > 0
    ? Object.keys(records[0] as Record<string, unknown>)
    : []);
  return {
    columns: safeColumns,
    rows: records.map((record) => safeColumns.map((column) => flattenValue((record as Record<string, unknown>)[column]))),
  };
};

const tableHtml = (config: ReportConfig): string => {
  if (!config.columns || !config.rows || config.rows.length === 0) return '';
  return `
    <table>
      <thead><tr>${config.columns.map((column) => `<th>${escapeHtml(column)}</th>`).join('')}</tr></thead>
      <tbody>
        ${config.rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>`;
};

const buildHtml = (config: ReportConfig): string => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(config.title)}</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #102039; background: #fff; }
  header { border-bottom: 3px solid #2563eb; padding-bottom: 14px; margin-bottom: 18px; }
  .eyebrow { font-size: 10px; letter-spacing: 1.4px; text-transform: uppercase; color: #2563eb; font-weight: 700; }
  h1 { margin: 6px 0 4px; font-size: 24px; color: #12304f; }
  .subtitle { font-size: 12px; color: #5b6b7f; }
  .meta { margin-top: 10px; font-size: 11px; color: #5b6b7f; }
  .summary { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0 20px; }
  .summary span { border: 1px solid #d5dfeb; border-radius: 8px; padding: 7px 10px; font-size: 11px; background: #f5f8fc; }
  table { width: 100%; border-collapse: collapse; font-size: 10px; }
  th { background: #12304f; color: #fff; text-align: left; padding: 7px 8px; text-transform: uppercase; letter-spacing: .4px; }
  td { padding: 6px 8px; border-bottom: 1px solid #dde5ef; vertical-align: top; }
  tr:nth-child(even) td { background: #f7f9fc; }
  tfoot td { background: #12304f !important; color: #fff; font-weight: 700; }
  .no-table { font-size: 12px; line-height: 1.6; }
  footer { margin-top: 22px; border-top: 1px solid #d5dfeb; padding-top: 8px; font-size: 9px; color: #7b8899; display: flex; justify-content: space-between; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>
  <header>
    <div class="eyebrow">${escapeHtml(config.eyebrow ?? 'SISTEMA BOI NA MÃO • RELATÓRIO')}</div>
    <h1>${escapeHtml(config.title)}</h1>
    <div class="subtitle">${escapeHtml(config.subtitle ?? 'Relatório gerado pelo sistema de manejo')}</div>
    <div class="meta">Gerado em ${new Date().toLocaleString('pt-BR')} • Safra 2025/2026</div>
  </header>
  ${config.lines && config.lines.length > 0
    ? `<div class="summary">${config.lines.map((line) => `<span>${escapeHtml(line)}</span>`).join('')}</div>`
    : ''}
  ${config.columns && config.rows && config.rows.length > 0 ? tableHtml(config) : '<div class="no-table">Relatório sem linhas detalhadas.</div>'}
  <footer>
    <span>Boi na Mão — Central de Manejo & Desmama</span>
    <span>Documento gerado eletronicamente</span>
  </footer>
  <script>window.addEventListener('load', function(){ setTimeout(function(){ window.focus(); window.print(); }, 250); });<\/script>
</body>
</html>`;

export const printReportPdf = (config: ReportConfig): void => {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.setAttribute('style', 'position:fixed;left:-10000px;top:0;width:1px;height:1px;border:0;');
  document.body.appendChild(frame);
  const frameDocument = frame.contentWindow?.document;
  if (!frameDocument) {
    frame.remove();
    window.print();
    return;
  }
  frameDocument.open();
  frameDocument.write(buildHtml(config));
  frameDocument.close();
  window.setTimeout(() => frame.remove(), 60000);
};

export const downloadCsv = (
  filename: string,
  columns: readonly string[],
  rows: readonly (readonly string[])[],
): void => {
  const content = [columns, ...rows].map((row) => row.map(escapeCsv).join(';')).join('\r\n');
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const reportToText = (config: ReportConfig): string => {
  const header = [config.title, config.subtitle, ...(config.lines ?? [])].filter(Boolean);
  const rows = config.columns && config.rows
    ? [config.columns.join(' • '), ...config.rows.map((row) => row.join(' • '))]
    : [];
  return [...header, '', ...rows].join('\n');
};

export const shareReportText = async (config: ReportConfig): Promise<boolean> => {
  const text = reportToText(config);
  try {
    if (navigator.share) {
      await navigator.share({ title: config.title, text });
      return true;
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    return false;
  }
  return false;
};
