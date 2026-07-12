import { formatCurrency, isThisMonth } from "./format.js";
import { getWalletTotal, getSavingsTotal, getInvestmentsTotal, getMonthlySummary } from "./financeCalculations.js";
import { getPocketSummaries } from "./budgetEngine.js";
import { calculateHealthScore } from "./healthScore.js";

export function buildAiUserContext(user, transactions, savingsGoals, investments) {
  const userTransactions = transactions.filter((t) => t.userId === user.id);
  const monthlyTransactions = userTransactions.filter((t) => isThisMonth(t.date));

  const spendingByCategory = {};
  monthlyTransactions
    .filter((t) => t.type === "debit")
    .forEach((t) => {
      const category = t.category || "other";
      spendingByCategory[category] = (spendingByCategory[category] || 0) + Number(t.amount || 0);
    });

  const recentTransactions = [...userTransactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 10)
    .map((t) => ({
      type: t.type,
      category: t.category,
      description: t.description,
      amount: t.amount,
      date: t.date,
      note: t.note,
    }));

  const { moneyOut } = getMonthlySummary(transactions, user.id);
  const pocketSummaries = getPocketSummaries(user, transactions);
  const health = calculateHealthScore(user, transactions, savingsGoals, investments);

  return {
    aiName: user.aiName || "AI Coach",
    fullName: user.fullName,
    balance: formatCurrency(getWalletTotal(user)),
    monthlyIncome: user.monthlyIncome ? formatCurrency(user.monthlyIncome) : null,
    budgetPockets: pocketSummaries.map((p) => ({
      label: p.label,
      pct: p.pct,
      allocated: formatCurrency(p.allocated),
      spent: formatCurrency(p.spent),
      exhausted: p.exhausted,
    })),
    monthlySpend: formatCurrency(moneyOut),
    spendingByCategory,
    recentTransactions,
    healthScore: health.total,
    savingsTotal: formatCurrency(getSavingsTotal(savingsGoals, user.id)),
    investmentTotal: formatCurrency(getInvestmentsTotal(investments, user.id)),
  };
}
