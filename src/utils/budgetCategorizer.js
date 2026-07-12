export const BUDGET_POCKETS = {
  needs: { key: "needs", label: "Needs", emoji: "🏠", defaultPct: 50 },
  selfSalary: { key: "selfSalary", label: "Self-Salary", emoji: "🎉", defaultPct: 10 },
  savings: { key: "savings", label: "Savings", emoji: "💰", defaultPct: 20 },
  investments: { key: "investments", label: "Investments", emoji: "📈", defaultPct: 10 },
  misc: { key: "misc", label: "Miscellaneous", emoji: "🎲", defaultPct: 5 },
  emergency: { key: "emergency", label: "Emergency Fund", emoji: "🔒", defaultPct: 5 },
};

export const BUDGET_POCKET_LIST = Object.values(BUDGET_POCKETS);

const KEYWORD_RULES = [
  { test: /rent|landlord|house\s*help|apartment/i, pocketKey: "needs", subLabel: "Housing" },
  { test: /airtime|recharge|data\b/i, pocketKey: "needs", subLabel: "Airtime & Data" },
  { test: /transport|uber|bolt|fuel|petrol|fare|keke|okada/i, pocketKey: "needs", subLabel: "Transport" },
  { test: /dstv|gotv|netflix|showmax|startimes|cable/i, pocketKey: "needs", subLabel: "Entertainment" },
  { test: /electricity|phcn|disco|nepa|prepaid|postpaid|meter/i, pocketKey: "needs", subLabel: "Utilities" },
  { test: /internet|wifi|router|broadband/i, pocketKey: "needs", subLabel: "Internet" },
  { test: /school|fees|tuition|books/i, pocketKey: "needs", subLabel: "Education" },
  { test: /food|grocery|groceries|market|foodstuff/i, pocketKey: "needs", subLabel: "Food" },
  { test: /suya|restaurant|takeaway|takeout|drinks|club|bar|hangout|shawarma|lounge/i, pocketKey: "selfSalary", subLabel: "Food & Fun" },
  { test: /shopping|clothes|shoes|fashion|makeup|salon/i, pocketKey: "selfSalary", subLabel: "Shopping" },
  { test: /gift|birthday|surprise/i, pocketKey: "selfSalary", subLabel: "Gifts" },
  { test: /ajo|esusu|group\s*savings|thrift/i, pocketKey: "savings", subLabel: "Ajo/Group Savings" },
  { test: /save|savings|piggy/i, pocketKey: "savings", subLabel: "Savings" },
  { test: /invest|stocks|shares|crypto|treasury/i, pocketKey: "investments", subLabel: "Investment" },
  { test: /emergency|hospital|medical|health|doctor/i, pocketKey: "emergency", subLabel: "Health/Emergency" },
];

export function suggestCategory(text) {
  const trimmed = text.trim();
  if (trimmed.length < 3) return null;

  for (const rule of KEYWORD_RULES) {
    if (rule.test.test(trimmed)) {
      const pocket = BUDGET_POCKETS[rule.pocketKey];
      return { pocketKey: rule.pocketKey, subLabel: rule.subLabel, label: `${pocket.label} — ${rule.subLabel}` };
    }
  }

  return { pocketKey: "misc", subLabel: "General", label: "Miscellaneous — General" };
}
