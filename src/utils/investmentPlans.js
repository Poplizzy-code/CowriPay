export const INVESTMENT_PLANS = [
  { id: "3-month", label: "3-Month Plan", months: 3, rate: 8, minAmount: 10000 },
  { id: "6-month", label: "6-Month Plan", months: 6, rate: 12, minAmount: 5000 },
  { id: "12-month", label: "12-Month Plan", months: 12, rate: 18, minAmount: 1000 },
];

export function getInvestmentPlan(planId) {
  return INVESTMENT_PLANS.find((p) => p.id === planId);
}

export function calculateProjection(amount, plan) {
  const interest = Math.round(amount * (plan.rate / 100) * (plan.months / 12));
  return { interest, total: amount + interest };
}
