import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import SpendingDoughnut from "../components/SpendingDoughnut.jsx";
import { formatCurrency } from "../utils/format.js";
import { CHART_CATEGORIES } from "../utils/chartPalette.js";
import {
  getWalletTotal,
  getSavingsTotal,
  getInvestmentsTotal,
  getSpendingBreakdown,
  getMonthlySummary,
} from "../utils/financeCalculations.js";
import { getPeriodBounds } from "../utils/periodRanges.js";

export default function FinanceOverview() {
  const { currentUser, transactions, savingsGoals, investments } = useApp();

  if (!currentUser) return null;

  const wallet = getWalletTotal(currentUser);
  const savingsTotal = getSavingsTotal(savingsGoals, currentUser.id);
  const investmentsTotal = getInvestmentsTotal(investments, currentUser.id);
  const netWorth = wallet + savingsTotal + investmentsTotal;

  const { start, end } = getPeriodBounds("month");
  const breakdown = getSpendingBreakdown(transactions, currentUser.id, { start, end });
  const doughnutData = CHART_CATEGORIES.map((cat) => ({
    name: cat.label,
    value: breakdown.buckets[cat.key],
    color: cat.color,
  }));

  const summary = getMonthlySummary(transactions, currentUser.id);
  const netPositive = summary.net >= 0;

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Your Financial Picture" subtitle="Everything in one place" />

      <div className="flex flex-col gap-4 p-5">
        <div className="glass-balance-card p-5 flex flex-col gap-1">
          <p className="text-label-caps">Total on CowriPay</p>
          <p className="text-display">{formatCurrency(netWorth)}</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <BreakdownCard label="Wallet" amount={wallet} color="#C9922B" bg="#FBF0DC" icon={walletIcon} />
          <BreakdownCard label="Savings" amount={savingsTotal} color="#10B981" bg="#D1FAE5" icon={savingsIcon} />
          <BreakdownCard label="Investments" amount={investmentsTotal} color="#0D2B55" bg="#E5E9F0" icon={investIcon} />
        </div>

        <div className="glass-card-light p-4">
          <h2 className="font-semibold text-navy mb-3">Spending This Month</h2>
          <SpendingDoughnut data={doughnutData} total={breakdown.total} />
        </div>

        <div className="glass-card p-4 flex flex-col gap-3">
          <h2 className="text-heading">Monthly Summary</h2>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-emerald">↑</span>
              <span className="text-sm text-subtext-dark">Money In</span>
            </div>
            <span className="font-semibold text-emerald">{formatCurrency(summary.moneyIn)}</span>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-red-400">↓</span>
              <span className="text-sm text-subtext-dark">Money Out</span>
            </div>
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

        <p className="text-xs text-white/35 text-center px-2">
          In full launch, this screen will also show balances from your other banks — GTBank,
          Access, PiggyVest, Cowrywise — all in one place.
        </p>
      </div>
    </div>
  );
}

function BreakdownCard({ label, amount, color, bg, icon }) {
  return (
    <div className="glass-card-light p-3 flex flex-col items-center gap-2 text-center">
      <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: bg, color }}>
        {icon}
      </div>
      <p className="text-[11px] text-ink/50">{label}</p>
      <p className="text-xs font-bold text-navy leading-tight break-all">{formatCurrency(amount)}</p>
    </div>
  );
}

const walletIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path
      d="M4 7C4 5.9 4.9 5 6 5H17C18.1 5 19 5.9 19 7V8H6C4.9 8 4 7.1 4 6"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <rect x="4" y="8" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="15.5" cy="13.5" r="1.2" fill="currentColor" />
  </svg>
);

const savingsIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M6 3V21M6 4H16L13 8L16 12H6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

const investIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M4 17L10 11L14 15L20 7M14 7H20V13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);
