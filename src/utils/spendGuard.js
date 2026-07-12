import { isThisWeek } from "./format.js";

export function checkSpendGuard(transactions, userId, category) {
  const matches = transactions.filter(
    (t) => t.userId === userId && t.category === category && t.type === "debit" && isThisWeek(t.date)
  );

  const count = matches.length;
  const totalAmount = matches.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  return { triggered: count >= 5, count, totalAmount };
}
