import { getPocketSummaries } from "./budgetEngine.js";
import { formatCurrency } from "./format.js";

const CATEGORY_LABELS = {
  transfer_out: "Transfers",
  transfer_in: "Transfers",
  airtime: "Airtime",
  data: "Data",
  bill_payment: "Bills",
  investment: "Investments",
  savings: "Savings",
  withdrawal: "Withdrawals",
  other: "Other",
};

export function getWeeklyCheckIn(user, transactions) {
  if (new Date().getDay() !== 1) return null;

  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);

  const lastWeekDebits = transactions.filter(
    (t) => t.userId === user.id && t.type === "debit" && new Date(t.date) >= weekAgo && new Date(t.date) < now
  );

  const total = lastWeekDebits.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  if (total === 0) return null;

  const byCategory = {};
  lastWeekDebits.forEach((t) => {
    const cat = t.category || "other";
    byCategory[cat] = (byCategory[cat] || 0) + Number(t.amount || 0);
  });
  const [biggestCategory] = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
  const biggestLabel = CATEGORY_LABELS[biggestCategory] || "Other";

  const byPocket = {};
  lastWeekDebits.forEach((t) => {
    if (!t.pocketKey) return;
    byPocket[t.pocketKey] = (byPocket[t.pocketKey] || 0) + Number(t.amount || 0);
  });
  const pocketEntries = Object.entries(byPocket).sort((a, b) => b[1] - a[1]);

  let statusPhrase = "";
  if (pocketEntries.length > 0) {
    const [topPocketKey] = pocketEntries[0];
    const summary = getPocketSummaries(user, transactions).find((p) => p.key === topPocketKey);
    if (summary) {
      const usedRatio = summary.allocated > 0 ? summary.spent / summary.allocated : 0;
      const status = usedRatio >= 1 ? "over" : usedRatio >= 0.8 ? "slightly over" : "on track";
      statusPhrase = ` You're ${status} on your ${summary.label} budget.`;
    }
  }

  const encouragement = statusPhrase.includes("over")
    ? "Let's rebalance this week."
    : "Keep up the good work!";

  const firstName = user.fullName.split(" ")[0];
  const message = `Good morning ${firstName}. Week review: You spent ${formatCurrency(
    total
  )} last week. Your biggest category was ${biggestLabel}.${statusPhrase} ${encouragement}`;

  return { message, total, biggestLabel };
}
