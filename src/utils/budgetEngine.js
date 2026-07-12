import { BUDGET_POCKETS } from "./budgetCategorizer.js";
import { isThisMonth } from "./format.js";

export function isBudgetActive(user) {
  return Boolean(user.budgetPockets && user.monthlyIncome > 0);
}

export function getPocketAmount(user, pocketKey) {
  if (!isBudgetActive(user)) return 0;
  const pct = user.budgetPockets[pocketKey]?.pct ?? 0;
  return Math.round((user.monthlyIncome * pct) / 100);
}

export function getPocketSpent(transactions, userId, pocketKey) {
  return transactions
    .filter(
      (t) =>
        t.userId === userId &&
        t.type === "debit" &&
        t.pocketKey === pocketKey &&
        isThisMonth(t.date)
    )
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
}

export function getMonthlySpend(transactions, userId) {
  return transactions
    .filter((t) => t.userId === userId && t.type === "debit" && isThisMonth(t.date))
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
}

export function getPocketSummaries(user, transactions) {
  if (!isBudgetActive(user)) return [];
  return Object.values(BUDGET_POCKETS).map((pocket) => {
    const allocated = getPocketAmount(user, pocket.key);
    const spent = getPocketSpent(transactions, user.id, pocket.key);
    return {
      ...pocket,
      pct: user.budgetPockets[pocket.key]?.pct ?? pocket.defaultPct,
      allocated,
      spent,
      remaining: Math.max(0, allocated - spent),
      exhausted: spent >= allocated,
    };
  });
}

/**
 * Checks whether an outgoing transaction of `amount`, categorised into `pocketKey`,
 * is allowed given the user's spending lock, monthly cap, and pocket budget — in that
 * priority order, since the lock is the strictest, user-irreversible control.
 */
export function checkTransactionAllowed({ user, transactions, amount, pocketKey }) {
  if (user.spendingLock?.active) {
    const lockUntil = new Date(user.spendingLock.lockUntil);
    if (new Date() < lockUntil) {
      if (amount > user.spendingLock.maxPerDay) {
        return {
          allowed: false,
          blockedBy: "lock",
          reason: `Your spending lock limits you to ${user.spendingLock.maxPerDay} per day until ${lockUntil.toLocaleDateString(
            "en-GB"
          )}.`,
        };
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const spentToday = transactions
        .filter((t) => t.userId === user.id && t.type === "debit" && new Date(t.date) >= today)
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
      if (spentToday + amount > user.spendingLock.maxPerDay) {
        return {
          allowed: false,
          blockedBy: "lock",
          reason: "This would exceed your daily spending lock limit for today.",
        };
      }
    }
  }

  if (user.spendingCap?.enabled) {
    const monthlySpend = getMonthlySpend(transactions, user.id);
    if (monthlySpend >= user.spendingCap.amount) {
      return { allowed: false, blockedBy: "cap", reason: "cap-reached" };
    }
    if (monthlySpend + amount > user.spendingCap.amount) {
      return { allowed: false, blockedBy: "cap", reason: "cap-would-exceed" };
    }
  }

  if (pocketKey && isBudgetActive(user)) {
    const allocated = getPocketAmount(user, pocketKey);
    const spent = getPocketSpent(transactions, user.id, pocketKey);
    if (spent + amount > allocated) {
      return { allowed: false, blockedBy: "pocket", pocketKey, allocated, spent };
    }
  }

  return { allowed: true };
}
