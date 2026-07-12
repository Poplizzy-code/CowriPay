export const WEEKDAYS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
];

const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function ordinal(n) {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function describeAutoSaveSchedule(frequency, anchorDay) {
  if (frequency === "Daily") return "every day";
  if (frequency === "Weekly") return `every ${WEEKDAY_NAMES[anchorDay ?? 1]}`;
  return `on the ${ordinal(anchorDay ?? 1)} of every month`;
}

/**
 * Computes the next date strictly after `fromISO` on which an auto-save debit should run,
 * given a frequency ("Daily" | "Weekly" | "Monthly") and an anchor (day-of-week 0-6 for
 * Weekly, day-of-month 1-31 for Monthly — clamped to the shorter month where needed).
 */
export function computeNextAutoSaveDate(fromISO, frequency, anchorDay) {
  const from = new Date(fromISO);

  if (frequency === "Daily") {
    const d = new Date(from);
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return d.toISOString();
  }

  if (frequency === "Weekly") {
    const target = anchorDay ?? from.getDay();
    const d = new Date(from);
    let diff = (target - d.getDay() + 7) % 7;
    if (diff === 0) diff = 7;
    d.setDate(d.getDate() + diff);
    d.setHours(9, 0, 0, 0);
    return d.toISOString();
  }

  // Monthly
  const targetDay = anchorDay ?? from.getDate();
  let year = from.getFullYear();
  let month = from.getMonth();
  let candidate = new Date(year, month, Math.min(targetDay, daysInMonth(year, month)), 9, 0, 0);
  if (candidate <= from) {
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
    candidate = new Date(year, month, Math.min(targetDay, daysInMonth(year, month)), 9, 0, 0);
  }
  return candidate.toISOString();
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Suggests an auto-save frequency, anchor day, and per-period amount that reaches
 * `targetAmount` by `targetDate`, preferring Weekly over Monthly once the monthly bite
 * would be a large share of income (a big weekly nudge feels lighter than a big monthly one).
 */
export function suggestAutoSavePlan({ targetAmount, targetDate, monthlyIncome, alreadySaved = 0 }) {
  const remaining = Math.max(0, targetAmount - alreadySaved);
  const now = new Date();
  const target = new Date(targetDate);
  const daysRemaining = Math.max(1, Math.ceil((target - now) / MS_PER_DAY));
  const monthsRemaining = Math.max(1, daysRemaining / 30.44);
  const weeksRemaining = Math.max(1, daysRemaining / 7);

  const monthlyNeeded = remaining / monthsRemaining;
  const weeklyNeeded = remaining / weeksRemaining;
  const dailyNeeded = remaining / daysRemaining;

  const pctOfIncome = monthlyIncome > 0 ? (monthlyNeeded / monthlyIncome) * 100 : null;

  let frequency = "Monthly";
  let rawAmount = monthlyNeeded;
  if (pctOfIncome !== null && pctOfIncome > 15) {
    frequency = "Weekly";
    rawAmount = weeklyNeeded;
  }

  const amount = Math.max(50, Math.ceil(rawAmount / 50) * 50);
  const anchorDay = frequency === "Weekly" ? now.getDay() : Math.min(now.getDate(), 28);

  return {
    frequency,
    anchorDay,
    amount,
    dailyEquivalent: Math.round(dailyNeeded),
    weeklyEquivalent: Math.round(weeklyNeeded),
    monthlyEquivalent: Math.round(monthlyNeeded),
    pctOfIncome: pctOfIncome !== null ? Math.round(pctOfIncome) : null,
    tight: pctOfIncome !== null && pctOfIncome > 30,
  };
}
