import { CHART_CATEGORIES, bucketForCategory } from "./chartPalette.js";
import { isThisMonth } from "./format.js";

export function getWalletTotal(user) {
  return user?.balance || 0;
}

export function getSavingsTotal(savingsGoals, userId) {
  return savingsGoals
    .filter((g) => g.userId === userId && g.status !== "completed")
    .reduce((sum, g) => sum + g.savedAmount, 0);
}

export function getInvestmentsTotal(investments, userId) {
  return investments
    .filter((i) => i.userId === userId)
    .reduce((sum, i) => sum + i.amount, 0);
}

export function getSpendingBreakdown(transactions, userId, { start, end } = {}) {
  const debits = transactions.filter((t) => {
    if (t.userId !== userId || t.type !== "debit") return false;
    const d = new Date(t.date);
    if (start && d < start) return false;
    if (end && d >= end) return false;
    return true;
  });

  const buckets = {};
  CHART_CATEGORIES.forEach((b) => {
    buckets[b.key] = 0;
  });

  debits.forEach((t) => {
    const bucket = bucketForCategory(t.category);
    buckets[bucket.key] += Number(t.amount || 0);
  });

  const total = Object.values(buckets).reduce((sum, v) => sum + v, 0);
  return { buckets, total };
}

export function getMonthlySummary(transactions, userId) {
  const monthlyTx = transactions.filter((t) => t.userId === userId && isThisMonth(t.date));
  const moneyIn = monthlyTx
    .filter((t) => t.type === "credit")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const moneyOut = monthlyTx
    .filter((t) => t.type === "debit")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  return { moneyIn, moneyOut, net: moneyIn - moneyOut };
}
