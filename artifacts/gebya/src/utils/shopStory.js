// shopStory.js — The brain that tells the owner what's happening.
//
// Every function answers ONE question:
//   computeSalesSummary   → "What did we sell?"
//   computeCreditSummary  → "Who owes me?"
//   computeStaffSummary   → "How is everyone doing?"
//   computeAttentionItems → "What needs me?"
//   computeHeroStatus     → "Am I okay?" (single sentence + CTA)
//   computeTodayStory     → "What should I remember today?"
//   computeRecommendations→ "What should I know?"
//   computePeriodVerdict  → "How was this period vs the last one?"
//
// All functions are pure — no side effects, no database calls.
// Input: pre-computed rows and metrics from reportSelectors.js.
// Output: structured objects ready for rendering.

import { amountOf, isTransferPayment } from './reportSelectors.js';
import { formatCurrency } from './currency.js';
import { plural } from './plural.js';

const DAY_MS = 86400000;

// ─── SALES SUMMARY ───────────────────────────────────────────
// "What did we sell?"

export function computeSalesSummary(metrics, lang = 'en') {
  const saleRows = metrics.saleRows || [];
  const totalSales = saleRows.length;
  const totalAmount = metrics.totalSold || 0;
  const averageSale = totalSales > 0 ? Math.round(totalAmount / totalSales) : 0;

  // Top items by revenue
  const byItem = new Map();
  for (const row of saleRows) {
    const name = row.item_name || row.item_note || (lang === 'am' ? 'ልዩ' : 'Other');
    const existing = byItem.get(name) || { name, revenue: 0, quantity: 0, count: 0 };
    existing.revenue += amountOf(row);
    existing.quantity += Number(row.quantity) || 0;
    existing.count += 1;
    byItem.set(name, existing);
  }
  const topItems = Array.from(byItem.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Payment breakdown
  let cashCount = 0;
  let transferCount = 0;
  let creditCount = 0;
  let partialCount = 0;
  for (const row of saleRows) {
    if (row.report_kind === 'credit' || String(row.payment_type || '').toLowerCase() === 'credit') {
      creditCount++;
    } else if (isTransferPayment(row)) {
      transferCount++;
    } else if (String(row.payment_type || '').toLowerCase() === 'partial') {
      partialCount++;
    } else {
      cashCount++;
    }
  }

  return {
    totalSales,
    totalAmount,
    averageSale,
    topItems,
    paymentBreakdown: { cash: cashCount, transfer: transferCount, credit: creditCount, partial: partialCount },
  };
}

// ─── CREDIT SUMMARY ──────────────────────────────────────────
// "Who owes me?"

export function computeCreditSummary(enrichedCustomerSummaries = [], lang = 'en') {
  const customersWithDebt = enrichedCustomerSummaries
    .filter(c => Number(c.balance || 0) > 0)
    .sort((a, b) => {
      // Overdue first, then by amount
      if (a.has_overdue && !b.has_overdue) return -1;
      if (!a.has_overdue && b.has_overdue) return 1;
      return Number(b.balance || 0) - Number(a.balance || 0);
    });

  const overdue = customersWithDebt.filter(c => c.has_overdue);
  const dueToday = customersWithDebt.filter(c => !c.has_overdue);
  const totalOwed = customersWithDebt.reduce((sum, c) => sum + Number(c.balance || 0), 0);
  const overdueAmount = overdue.reduce((sum, c) => sum + Number(c.overdue_amount || c.balance || 0), 0);
  const largestDebt = customersWithDebt.length > 0 ? customersWithDebt[0] : null;

  return {
    customers: customersWithDebt,
    overdue,
    dueToday,
    totalOwed,
    overdueAmount,
    overdueCount: overdue.length,
    largestDebt,
    totalCount: customersWithDebt.length,
  };
}

// ─── STAFF SUMMARY ───────────────────────────────────────────
// "How is everyone doing?"

export function computeStaffSummary(staffRows = [], lang = 'en') {
  if (staffRows.length === 0) return null;

  const total = staffRows.reduce((sum, s) => sum + s.sold, 0);
  const topSeller = staffRows.length > 0 ? staffRows[0] : null;

  return {
    staff: staffRows,
    count: staffRows.length,
    total,
    topSeller,
  };
}

// ─── ATTENTION ITEMS ─────────────────────────────────────────
// "What needs me?"

export function computeAttentionItems({
  closingDone = false,
  cashExpected = 0,
  cashVariance = 0,
  overdueCount = 0,
  overdueAmount = 0,
  largestOverdueDays = 0,
  salesCount = 0,
  avgSalesCount = 0,
  expenses = 0,
  avgExpenses = 0,
  lang = 'en',
}) {
  const items = [];

  // Cash not counted
  if (!closingDone) {
    items.push({
      type: 'cash_pending',
      severity: 'urgent',
      message: lang === 'am' ? 'ገንዘብ ገና አልተጠቀሰም' : 'Cash not counted yet',
      detail: lang === 'am'
        ? `የሚጠበቅ: ${formatCurrency(cashExpected, lang)}`
        : `Expected: ${formatCurrency(cashExpected, lang)}`,
      action: lang === 'am' ? 'ገንዘብ ቅጠል' : 'Count Cash',
      actionType: 'count_cash',
    });
  }

  // Cash mismatch
  if (closingDone && Math.abs(cashVariance) > cashExpected * 0.05) {
    const direction = cashVariance > 0 ? (lang === 'am' ? 'በዚህ ብዛት ተጨማሪ ነው' : 'more than expected') : (lang === 'am' ? 'በዚህ ብዛት ያነሰ ነው' : 'less than expected');
    items.push({
      type: 'cash_mismatch',
      severity: 'urgent',
      message: lang === 'am' ? 'ገንዘብ አይዛመድም' : 'Cash does not match',
      detail: `${formatCurrency(Math.abs(cashVariance), lang)} ${direction}`,
      action: lang === 'am' ? '🔍 መመርመር' : 'Review',
      actionType: 'review',
    });
  }

  // Overdue customers
  if (overdueCount > 0) {
    items.push({
      type: 'overdue_customers',
      severity: 'warning',
      message: lang === 'am'
        ? `${overdueCount} ደንበኛ ይሄዳቸዋል`
        : `${overdueCount} ${plural(overdueCount, 'customer')} ${plural(overdueCount, 'owes', 'owe')} you`,
      detail: lang === 'am'
        ? `ጠቅላላ: ${formatCurrency(overdueAmount, lang)}`
        : `Total: ${formatCurrency(overdueAmount, lang)} · Oldest: ${largestOverdueDays} days`,
      action: lang === 'am' ? 'ያስታውሱ' : 'Remind',
      actionType: 'overdue',
    });
  }

  // Low sales (compared to average)
  if (avgSalesCount > 0 && salesCount < avgSalesCount * 0.5 && salesCount > 0) {
    items.push({
      type: 'low_sales',
      severity: 'warning',
      message: lang === 'am' ? 'ሽያጭ ከመደበኛው ዝቅተኛ ነው' : 'Sales are lower than usual',
      detail: lang === 'am'
        ? `በአጠቃላይ ${avgSalesCount} ሽያጭ ይሆናል · ${salesCount} ብቻ`
        : `Usually ${avgSalesCount} sales by now · Only ${salesCount} today`,
      action: null,
      actionType: null,
    });
  }

  // High expenses
  if (avgExpenses > 0 && expenses > avgExpenses * 1.5) {
    items.push({
      type: 'high_expenses',
      severity: 'warning',
      message: lang === 'am' ? 'ወጪ ከመደበኛው ከፍተኛ ነው' : 'Expenses are higher than usual',
      detail: lang === 'am'
        ? `በአጠቃላይ ${formatCurrency(avgExpenses, lang)} · ዛሬ ${formatCurrency(expenses, lang)}`
        : `Usually ${formatCurrency(avgExpenses, lang)} · Today ${formatCurrency(expenses, lang)}`,
      action: null,
      actionType: null,
    });
  }

  return items;
}


// ─── PERIOD VERDICT ──────────────────────────────────────────
// "How was this period vs the last one?" — one plain sentence.
// Returns { text, tone } like computeRecommendations.

export function computePeriodVerdict({ current = null, previous = null, lang = 'en' }) {
  const cur = Number(current?.totalSold || 0);
  const prev = Number(previous?.totalSold || 0);

  if (prev <= 0 && cur <= 0) {
    return {
      tone: 'neutral',
      text: lang === 'am' ? 'በዚህ ጊዜ ምንም ሽያጭ አልነበረም' : 'No sales in this period.',
    };
  }
  if (prev <= 0) {
    return {
      tone: 'positive',
      text: lang === 'am'
        ? `${formatCurrency(cur, lang)} ሽያጭ — ከቀዳሚ ጊዜ ጋር ለማነጻጸር አዲስ ነው`
        : `${formatCurrency(cur, lang)} in sales — nothing to compare with yet.`,
    };
  }

  const pct = Math.round(((cur - prev) / prev) * 100);
  if (pct > 10) {
    return {
      tone: 'positive',
      text: lang === 'am'
        ? `${formatCurrency(cur, lang)} — ከቀዳሚ ጊዜ ${pct}% ጨምሯል 📈`
        : `${formatCurrency(cur, lang)} — ${pct}% more than last period 📈`,
    };
  }
  if (pct < -10) {
    return {
      tone: 'warning',
      text: lang === 'am'
        ? `${formatCurrency(cur, lang)} — ከቀዳሚ ጊዜ ${Math.abs(pct)}% ቀንሷል 📉`
        : `${formatCurrency(cur, lang)} — ${Math.abs(pct)}% less than last period 📉`,
    };
  }
  return {
    tone: 'neutral',
    text: lang === 'am'
      ? `${formatCurrency(cur, lang)} — ከቀዳሚ ጊዜ ጋር ተመሳሳይ ነው`
      : `${formatCurrency(cur, lang)} — about the same as last period.`,
  };
}

// ─── HERO STATUS ──────────────────────────────────────────────
// "Am I okay?" — single sentence + one CTA button

export function computeHeroStatus({
  metrics,
  closingDone = false,
  cashVariance = 0,
  overdueCount = 0,
  staffRows = [],
  period = 'day',
  lang = 'en',
}) {
  const salesCount = metrics.saleRows?.length || 0;
  const cashExpected = metrics.cashExpected || 0;
  const hasOverdue = overdueCount > 0;
  const unconfirmedStaff = staffRows.filter(s => !s.confirmed);
  const cashMismatch = closingDone && Math.abs(cashVariance) > (cashExpected || 1) * 0.05;

  if (!closingDone && (period === 'evening' || period === 'night')) {
    return {
      sentence: lang === 'am'
        ? 'አንድ ቀሪ ሥራ፦ ገንዘብህን ቆጥር'
        : 'One thing left: Count your cash.',
      cta: lang === 'am' ? '💰 ገንዘብ ቆጠራ' : '💰 Count Cash →',
      actionType: 'count_cash',
    };
  }
  if (!closingDone) {
    return {
      sentence: lang === 'am'
        ? 'ዛሬ የሱቅህ ቀን አሁንም አልተዘጋም'
        : 'Your day isn\'t closed yet.',
      cta: lang === 'am' ? '💰 ገንዘብ ቆጠራ' : '💰 Count Cash →',
      actionType: 'count_cash',
    };
  }
  if (cashMismatch) {
    return {
      sentence: lang === 'am'
        ? `ገንዘብ አይዛመድም፦ ልዩነቱ ${formatCurrency(Math.abs(cashVariance), lang)}`
        : `Cash doesn\'t match — off by ${formatCurrency(Math.abs(cashVariance), lang)}.`,
      cta: lang === 'am' ? '📋 መረምር' : '📋 Review',
      actionType: 'review',
    };
  }
  if (unconfirmedStaff.length > 0) {
    return {
      sentence: lang === 'am'
        ? `${unconfirmedStaff.length} ሰራተኛ ገንዘብ አላስረከበም`
        : `${unconfirmedStaff.length} staff haven\'t reported cash.`,
      cta: lang === 'am' ? '👥 ሰብስብ' : '👥 Collect →',
      actionType: 'collect_staff',
    };
  }
  if (hasOverdue) {
    return {
      sentence: lang === 'am'
        ? `${overdueCount} ደንበኛ ዕዳ አለባቸው`
        : `${overdueCount} ${plural(overdueCount, 'customer')} ${plural(overdueCount, 'owes', 'owe')} you.`,
      cta: lang === 'am' ? '🔔 አስታውስ' : '🔔 Remind →',
      actionType: 'overdue',
    };
  }
  if (salesCount === 0) {
    return {
      sentence: lang === 'am'
        ? 'ዛሬ ገና ምንም ሽያጭ የለም'
        : 'No sales yet today.',
      cta: lang === 'am' ? '🛒 ሽያጭ መዝግብ' : '🛒 Record Sale →',
      actionType: 'sale',
    };
  }
  return {
    sentence: lang === 'am'
      ? `ሁሉም ደህና ነው፦ ${salesCount} ሽያጮች፣ ${formatCurrency(cashExpected, lang)} ጥሬ ገንዘብ`
      : `All good — ${salesCount} ${plural(salesCount, 'sale')}, ${formatCurrency(cashExpected, lang)} cash.`,
    cta: lang === 'am' ? '📒 ዝርዝር ይመልከቱ' : '📒 View Details',
    actionType: 'view_details',
  };
}

// ─── TODAY'S STORY ────────────────────────────────────────────
// "What should I remember?" — narrative paragraph (3-5 sentences)

export function computeTodayStory({
  metrics,
  staffSummary = null,
  overdueCount = 0,
  overdueAmount = 0,
  closingDone = false,
  cashVariance = 0,
  creditCollected = 0,
  expenseCount = 0,
  lang = 'en',
}) {
  const salesCount = metrics.saleRows?.length || 0;
  const totalSold = metrics.totalSold || 0;
  const cashExpected = metrics.cashExpected || 0;
  const cashMismatch = closingDone && Math.abs(cashVariance) > (cashExpected || 1) * 0.05;

  const parts = [];

  if (lang === 'am') {
    if (salesCount === 0) {
      parts.push('ዛሬ ምንም ሽያጭ አልተከናወነም');
    } else if (salesCount <= 5) {
      parts.push(`ዛሬ ${salesCount} ሽያጮች ተመዝግበዋል፣ ${formatCurrency(totalSold, lang)}`);
    } else {
      parts.push(`ዛሬ ${salesCount} ሽያጮች፣ ${formatCurrency(totalSold, lang)}`);
    }

    if (staffSummary?.staff?.length > 0) {
      const names = staffSummary.staff.map(s => s.name).join('፣ ');
      parts.push(`${names} ሸጠዋል`);
    }

    if (creditCollected > 0) {
      parts.push(`${formatCurrency(creditCollected, lang)} ዕዳ ተሰብስቧል`);
    }

    if (closingDone && !cashMismatch) {
      parts.push('ገንዘብ በትክክል ተጣጥሟል');
    } else if (closingDone && cashMismatch) {
      parts.push(`ገንዘብ አልተጣጣመም፦ ልዩነቱ ${formatCurrency(Math.abs(cashVariance), lang)}`);
    }

    if (expenseCount > 0) {
      parts.push(`${formatCurrency(metrics.spentToday || 0, lang)} ወጪ ተደርጓል`);
    }

    return parts.join('። ') + '።';
  }

  if (salesCount === 0) {
    parts.push('You opened but no sales were recorded today.');
  } else if (salesCount <= 5) {
    parts.push(`You recorded ${salesCount} ${plural(salesCount, 'sale')} worth ${formatCurrency(totalSold, lang)} today.`);
  } else {
    parts.push(`${salesCount} ${plural(salesCount, 'sale')} today totalling ${formatCurrency(totalSold, lang)}.`);
  }

  if (staffSummary?.staff?.length > 0) {
    const names = staffSummary.staff.map(s => s.name).join(', ');
    parts.push(`${names} handled sales.`);
  }

  if (creditCollected > 0) {
    parts.push(`${formatCurrency(creditCollected, lang)} in old debts was collected.`);
  }

  if (closingDone && !cashMismatch) {
    parts.push('Cash balanced perfectly at closing.');
  } else if (closingDone && cashMismatch) {
    parts.push(`Cash was off by ${formatCurrency(Math.abs(cashVariance), lang)} at closing.`);
  }

  if (overdueCount > 0) {
    parts.push(`${overdueCount} ${plural(overdueCount, 'customer')} still ${plural(overdueCount, 'owes', 'owe')} ${formatCurrency(overdueAmount, lang)}.`);
  }

  if (expenseCount > 0) {
    parts.push(`${formatCurrency(metrics.spentToday || 0, lang)} in expenses.`);
  }

  return parts.join(' ') + (parts.length > 0 ? '' : 'A quiet day with nothing recorded.');
}

// ─── RECOMMENDATIONS ──────────────────────────────────────────
// "What should I know?" — up to 4 insight sentences.
// Each rec carries a tone so the UI can colour-code it:
//   'positive' → things going well (green)
//   'warning'  → needs attention (amber)
//   'neutral'  → plain observation

export function computeRecommendations({
  metrics,
  priorMetrics = null,
  staffSummary = null,
  overdueCount = 0,
  closingDone = false,
  creditCollected = 0,
  lang = 'en',
}) {
  const recs = [];
  const totalSold = metrics.totalSold || 0;

  // Sales trend
  if (priorMetrics && priorMetrics.totalSold > 0) {
    const diff = totalSold - priorMetrics.totalSold;
    const pct = Math.round((diff / priorMetrics.totalSold) * 100);
    if (pct > 20) {
      recs.push({
        tone: 'positive',
        text: lang === 'am'
          ? `ሽያጭ ከትናንት ${pct}% ጨምሯል`
          : `Sales are ${pct}% higher than yesterday.`,
      });
    } else if (pct < -20) {
      recs.push({
        tone: 'warning',
        text: lang === 'am'
          ? `ሽያጭ ከትናንት ${Math.abs(pct)}% ቀንሷል`
          : `Sales are ${Math.abs(pct)}% lower than yesterday.`,
      });
    } else {
      recs.push({
        tone: 'neutral',
        text: lang === 'am'
          ? `ሽያጭ ከትናንት ጋር ሲነጻጸር የተረጋጋ ነው`
          : `Sales are stable compared to yesterday.`,
      });
    }
  }

  // Top selling item
  const saleRows = metrics.saleRows || [];
  const byItem = new Map();
  for (const row of saleRows) {
    const name = row.item_name || row.item_note || 'Other';
    byItem.set(name, (byItem.get(name) || 0) + amountOf(row));
  }
  const topItems = Array.from(byItem.entries()).sort((a, b) => b[1] - a[1]);
  if (topItems.length > 0) {
    const [topName, topAmount] = topItems[0];
    recs.push({
      tone: 'positive',
      text: lang === 'am'
        ? `${topName} በብዛት ተሽጧል፦ ${formatCurrency(topAmount, lang)}`
        : `${topName} sold the most: ${formatCurrency(topAmount, lang)}.`,
    });
  }

  // Staff insight
  if (staffSummary?.staff?.length > 1) {
    const top = staffSummary.staff[0];
    recs.push({
      tone: 'neutral',
      text: lang === 'am'
        ? `${top.name} ${formatCurrency(top.sold, lang)} ሸጠዋል — ከፍተኛ ሻጭ`
        : `${top.name} sold ${formatCurrency(top.sold, lang)} — top seller today.`,
    });
  }

  // Debt collection insight
  if (creditCollected > 0) {
    recs.push({
      tone: 'positive',
      text: lang === 'am'
        ? `${formatCurrency(creditCollected, lang)} ዕዳ ሰብስበሃል`
        : `You collected ${formatCurrency(creditCollected, lang)} in old debts. Good job!`,
    });
  } else if (overdueCount > 0) {
    recs.push({
      tone: 'warning',
      text: lang === 'am'
        ? `${overdueCount} ደንበኛ ዕዳ አለባቸው — ማስታወስ ያስፈልጋል`
        : `${overdueCount} ${plural(overdueCount, 'customer')} still ${plural(overdueCount, 'owes', 'owe')} — send reminders.`,
    });
  }

  // Pad to at least 1
  if (recs.length === 0) {
    recs.push({
      tone: 'neutral',
      text: lang === 'am'
        ? 'ዛሬ ምንም ልዩ ነገር አልተስተዋለም'
        : 'Nothing unusual to report today.',
    });
  }

  return recs.slice(0, 4);
}


