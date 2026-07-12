import { isThisMonth } from "./format.js";
import { getPocketSummaries } from "./budgetEngine.js";

const NOTE_REQUIRED_CATEGORIES = ["transfer_out", "airtime", "data", "bill_payment", "investment"];

export function calculateHealthScore(user, transactions, savingsGoals, investments) {
  const userTx = transactions.filter((t) => t.userId === user.id);
  const monthlyTx = userTx.filter((t) => isThisMonth(t.date));

  // Savings rate — 20pts, full marks at 20%+ of income saved this month
  const savingsThisMonth = monthlyTx
    .filter((t) => t.type === "debit" && t.category === "savings")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const income = user.monthlyIncome || 0;
  const savingsRate = income > 0 ? savingsThisMonth / income : 0;
  const savingsPoints = Math.min(20, Math.round((savingsRate / 0.2) * 20));

  // Budget adherence — 20pts, based on fraction of pockets not exhausted
  const pockets = getPocketSummaries(user, transactions);
  const budgetPoints =
    pockets.length === 0
      ? 0
      : Math.round((pockets.filter((p) => !p.exhausted).length / pockets.length) * 20);

  // Investment activity — 20pts, any active investment
  const hasActiveInvestment = investments.some((i) => i.userId === user.id && i.status === "active");
  const investmentPoints = hasActiveInvestment ? 20 : 0;

  // Transaction documentation — 20pts, 80%+ of relevant debits have a note
  const documentable = userTx.filter((t) => t.type === "debit" && NOTE_REQUIRED_CATEGORIES.includes(t.category));
  const documented = documentable.filter((t) => t.note && t.note.trim().length >= 3);
  const documentationRate = documentable.length > 0 ? documented.length / documentable.length : 0;
  const documentationPoints = Math.min(20, Math.round((documentationRate / 0.8) * 20));

  // Ajo/group savings — 10pts (no group-savings feature exists yet, so this stays at 0)
  const ajoPoints = 0;

  // Income registered — 10pts
  const incomePoints = income > 0 ? 10 : 0;

  const total = Math.min(
    100,
    savingsPoints + budgetPoints + investmentPoints + documentationPoints + ajoPoints + incomePoints
  );

  return {
    total,
    breakdown: {
      savings: savingsPoints,
      budget: budgetPoints,
      investment: investmentPoints,
      documentation: documentationPoints,
      ajo: ajoPoints,
      income: incomePoints,
    },
  };
}

export function getHealthScoreTier(score) {
  if (score <= 40) return { color: "#EF4444", label: "Needs attention", sparkle: false };
  if (score <= 70) return { color: "#C9922B", label: "Building momentum", sparkle: false };
  if (score <= 90) return { color: "#10B981", label: "Good standing", sparkle: false };
  return { color: "#10B981", label: "Excellent", sparkle: true };
}

export function getHealthScoreComment(score, aiName) {
  if (score <= 40) return `${aiName}: Let's tighten things up together — a few small changes will move this fast.`;
  if (score <= 70) return `${aiName}: You're building real momentum — keep documenting your spending.`;
  if (score <= 90) return `${aiName}: Good standing! Your habits are working — stay consistent.`;
  return `${aiName}: Excellent work — you're managing your money like a pro. ✨`;
}
