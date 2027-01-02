// ─── Safe JSON parsing for sync responses (R-8) ─────────────────────────
// A hosting fallback page, a captive portal or a proxy error can answer an
// API call with HTML (often with HTTP 200). Calling res.json() then throws the
// raw parser message ("Unexpected token '<', "<!doctype "... is not valid
// JSON"), which used to be stored as the sync error and shown verbatim to the
// shopkeeper. Parse defensively and raise a short, actionable message instead.
function unexpectedReplyError(label, status) {
  const err = new Error(`${label}: server sent an unexpected reply — will retry.`);
  err.code = 'NON_JSON_RESPONSE';
  err.status = status;
  return err;
}

export async function readJsonResponse(res, label = 'Sync') {
  // Real Response objects expose .text(); a few test doubles only implement
  // .json(). Support both and map every failure to the same friendly error.
  if (typeof res?.text === 'function') {
    let text;
    try {
      text = await res.text();
    } catch {
      throw unexpectedReplyError(label, res?.status);
    }
    // 204 / empty success bodies are valid; treat them as an empty object.
    if (!text || !text.trim()) return {};
    try {
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      throw unexpectedReplyError(label, res?.status);
    }
  }
  if (typeof res?.json === 'function') {
    try {
      const parsed = await res.json();
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      throw unexpectedReplyError(label, res?.status);
    }
  }
  throw unexpectedReplyError(label, res?.status);
}
