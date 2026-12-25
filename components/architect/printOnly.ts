/** Printing keeps one sheet and drops the rest of the site, so no blank pages follow it. */
export const printOnly = (id: string) => `@media print {
  @page { margin: 12mm }
  body *:not(#${id}, #${id} *, :has(#${id})) { display: none !important }
  :has(#${id}) { background: #fff !important; min-height: 0 !important; padding: 0 !important; margin: 0 !important; overflow: visible !important }
  #${id} { background: #fff; zoom: 0.72; print-color-adjust: exact; -webkit-print-color-adjust: exact }
  #${id} section, #${id} li { break-inside: avoid }
}`
