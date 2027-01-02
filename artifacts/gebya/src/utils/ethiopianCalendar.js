import { toEthiopian } from 'ethiopian-date';

// I-1..I-4: date/time formatting follows the selected UI language.
// LangProvider calls setCalendarLang(lang) whenever the user switches, so
// components that call these helpers without a lang argument (ReportView,
// HistoryView, TxRow, TimelineView, ...) no longer render Ethiopic month or
// day-part names inside the English UI. Callers that already know the
// language can pass it explicitly. Default stays 'am' for non-React callers
// (CSV exports called with an explicit lang, Telegram messages).
let calendarLang = 'am';

export function setCalendarLang(lang) {
  calendarLang = lang === 'en' ? 'en' : 'am';
}

export function getCalendarLang() {
  return calendarLang;
}

function resolveLang(lang) {
  return lang === 'en' || lang === 'am' ? lang : calendarLang;
}

const ETHIOPIAN_MONTHS = [
  'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት',
  'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ'
];

// Transliterated names used in English mode.
const ETHIOPIAN_MONTHS_EN = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit',
  'Megabit', 'Miazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'
];

function getEthiopianParts(date, lang) {
  const d = new Date(date);
  const [ethYear, ethMonthIdx, ethDay] = toEthiopian(
    d.getFullYear(),
    d.getMonth() + 1,
    d.getDate()
  );
  const names = resolveLang(lang) === 'en' ? ETHIOPIAN_MONTHS_EN : ETHIOPIAN_MONTHS;
  const monthName = names[ethMonthIdx - 1] || names[12];
  return { year: ethYear, month: ethMonthIdx, day: ethDay, monthName };
}

export function formatEthiopian(date, lang) {
  const { day, monthName, year } = getEthiopianParts(date, lang);
  return `${day} ${monthName} ${year}`;
}

const ETHIOPIAN_TIME_PERIODS = {
  MORNING: 'ጠዋት',   // 6AM–11:59AM (Western)
  DAY: 'ቀን',         // 12PM–5:59PM
  EVENING: 'ማታ',     // 6PM–11:59PM
  NIGHT: 'ሌሊት',     // 12AM–5:59AM
};

const ETHIOPIAN_TIME_PERIODS_EN = {
  MORNING: 'morning',
  DAY: 'afternoon',
  EVENING: 'evening',
  NIGHT: 'night',
};

function getEthiopianHour(westernHours) {
  const ethHour = (westernHours + 6) % 12;
  return ethHour === 0 ? 12 : ethHour;
}

function getEthiopianPeriod(westernHours, lang) {
  const periods = resolveLang(lang) === 'en' ? ETHIOPIAN_TIME_PERIODS_EN : ETHIOPIAN_TIME_PERIODS;
  if (westernHours >= 6 && westernHours < 12) return periods.MORNING;
  if (westernHours >= 12 && westernHours < 18) return periods.DAY;
  if (westernHours >= 18 && westernHours < 24) return periods.EVENING;
  return periods.NIGHT;
}

export function formatEthiopianTime(timestamp, lang) {
  const d = new Date(timestamp);
  const westernHours = d.getHours();
  const hour = getEthiopianHour(westernHours);
  const period = getEthiopianPeriod(westernHours, lang);
  const minutes = d.getMinutes();
  return `${hour}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function formatEthiopianShort(date, lang) {
  const { day, monthName } = getEthiopianParts(date, lang);
  return `${day} ${monthName}`;
}

export function getCurrentEthiopianDate(lang) {
  return formatEthiopian(new Date(), lang);
}

export function getDueDateOptions(lang) {
  const l = resolveLang(lang);
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const todayParts = getEthiopianParts(today, l);
  const tomorrowParts = getEthiopianParts(tomorrow, l);
  const nextWeekParts = getEthiopianParts(nextWeek, l);

  const words = l === 'en'
    ? { today: 'Today', tomorrow: 'Tomorrow', nextWeek: 'Next week' }
    : { today: 'ዛሬ', tomorrow: 'ነገ', nextWeek: 'ሳም' };

  return [
    { label: `${words.today} ${todayParts.day}`, value: today.getTime(), day: todayParts.day, display: formatEthiopianShort(today, l) },
    { label: `${words.tomorrow} ${tomorrowParts.day}`, value: tomorrow.getTime(), day: tomorrowParts.day, display: formatEthiopianShort(tomorrow, l) },
    { label: `${words.nextWeek} ${nextWeekParts.day}`, value: nextWeek.getTime(), day: nextWeekParts.day, display: formatEthiopianShort(nextWeek, l) },
  ];
}

export function getCreditStatus(dueDateTs) {
  const now = Date.now();
  const daysUntil = Math.floor((dueDateTs - now) / (1000 * 60 * 60 * 24));

  if (daysUntil < 0) return { label: 'Overdue', color: 'red', dot: '🔴' };
  if (daysUntil <= 2) return { label: 'Due soon', color: 'red', dot: '🔴' };
  if (daysUntil <= 7) return { label: 'Due this week', color: 'yellow', dot: '🟡' };
  return { label: 'OK', color: 'green', dot: '🟢' };
}
