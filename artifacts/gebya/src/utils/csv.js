// S-3: one CSV cell encoder for every export (ledger reports, supplier ledger,
// full backup CSV, report export, bank dashboard).
//
// Free-text fields (customer/supplier names, notes, item names) can start with
// a spreadsheet formula character. Excel, LibreOffice and Google Sheets treat
// cells beginning with = + - @ (or a tab/CR) as formulas even when quoted, so
// those cells are prefixed with an apostrophe. Cells containing a comma,
// quote, CR or LF are RFC 4180 quoted.
export function escapeCsv(val) {
  let s = String(val ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}
