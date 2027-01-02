const MESSAGES = {
  invalid_json: {
    en: 'This file is not a valid backup file.',
    am: 'ይህ ፋይል ትክክለኛ የምትኬ ፋይል አይደለም።',
  },
  unsupported_version: {
    en: 'This backup version is not supported by the app.',
    am: 'ይህ የምትኬ ስሪት በመተግበሪያው አይደገፍም።',
  },
  invalid_envelope: {
    en: 'This file is not a valid Gebya backup file.',
    am: 'ይህ ፋይል ትክክለኛ የገብያ ምትኬ ፋይል አይደለም።',
  },
  invalid_table: {
    en: 'The backup file is incomplete or damaged. Nothing was changed.',
    am: 'የምትኬ ፋይሉ ያልተሟላ ወይም የተበላሸ ነው። ምንም ነገር አልተቀየረም።',
  },
  unsupported_table: {
    en: 'The backup contains data this app version cannot restore. Nothing was changed.',
    am: 'ምትኬው ይህ የመተግበሪያ ስሪት ሊመልሰው የማይችል ውሂብ ይዟል። ምንም ነገር አልተቀየረም።',
  },
  invalid_row: {
    en: 'The backup contains a damaged record. Nothing was changed.',
    am: 'ምትኬው የተበላሸ መዝገብ ይዟል። ምንም ነገር አልተቀየረም።',
  },
  duplicate_id: {
    en: 'The backup contains duplicate record IDs. Nothing was changed.',
    am: 'ምትኬው ተደጋጋሚ የመዝገብ መለያዎችን ይዟል። ምንም ነገር አልተቀየረም።',
  },
  conflicting_identity: {
    en: 'The backup contains conflicting shop identifiers. Nothing was changed.',
    am: 'ምትኬው የሚጋጩ የሱቅ መለያዎችን ይዟል። ምንም ነገር አልተቀየረም።',
  },
  cross_shop: {
    en: 'This backup belongs to a different shop. Restore was blocked and nothing was changed.',
    am: 'ይህ ምትኬ የሌላ ሱቅ ነው። መልሶ ማስቀመጥ ታግዷል፤ ምንም ነገር አልተቀየረም።',
  },
};

export function describeRestoreError(error, lang = 'en') {
  const key = error?.code && MESSAGES[error.code] ? error.code : null;
  if (key) return MESSAGES[key][lang] || MESSAGES[key].en;
  return lang === 'am'
    ? 'ምትኬውን መመለስ አልተቻለም። ምንም ነገር አልተቀየረም።'
    : 'Could not restore this backup. Nothing was changed.';
}
