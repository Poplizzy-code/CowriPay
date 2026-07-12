import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import SpendingDoughnut from "../components/SpendingDoughnut.jsx";
import { formatCurrency } from "../utils/format.js";
import { CHART_CATEGORIES } from "../utils/chartPalette.js";
import { getSpendingBreakdown, getMonthlySummary } from "../utils/financeCalculations.js";
import { getPeriodBounds } from "../utils/periodRanges.js";

export default function BusinessReports() {
  const { currentUser, businessAccounts, businessTransactions } = useApp();
  const business = businessAccounts.find((b) => b.ownerUserId === currentUser?.id);

  if (!currentUser || !business) return null;

  const { start, end } = getPeriodBounds("month");
  const breakdown = getSpendingBreakdown(businessTransactions, business.id, { start, end });
  const doughnutData = CHART_CATEGORIES.map((cat) => ({
    name: cat.label,
    value: breakdown.buckets[cat.key],
    color: cat.color,
  }));
  const summary = getMonthlySummary(businessTransactions, business.id);
  const netPositive = summary.net >= 0;

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Business Reports" subtitle="This month's activity" />

      <div className="flex flex-col gap-4 p-5">
        <div className="glass-balance-card p-5 flex flex-col gap-1">
          <p className="text-label-caps">Business Wallet</p>
          <p className="text-display">{formatCurrency(business.balance)}</p>
        </div>

        <div className="glass-card-light p-4">
          <h2 className="font-semibold text-navy mb-3">Spending This Month</h2>
          <SpendingDoughnut data={doughnutData} total={breakdown.total} />
        </div>

        <div className="glass-card p-4 flex flex-col gap-3">
          <h2 className="text-heading">Monthly Summary</h2>
          <div className="flex justify-between items-center">
            <span className="text-sm text-subtext-dark">Money In</span>
            <span className="font-semibold text-emerald">{formatCurrency(summary.moneyIn)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-subtext-dark">Money Out</span>
            <span className="font-semibold text-red-400">{formatCurrency(summary.moneyOut)}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-white/10">
            <span className="text-sm font-medium text-body-dark">Net this month</span>
            <span className={`font-bold ${netPositive ? "text-emerald" : "text-red-400"}`}>
              {netPositive ? "+" : "-"}
              {formatCurrency(Math.abs(summary.net))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
