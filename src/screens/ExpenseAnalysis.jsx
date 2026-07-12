import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import DailySpendBarChart from "../components/DailySpendBarChart.jsx";
import { formatCurrency } from "../utils/format.js";
import { CHART_CATEGORIES } from "../utils/chartPalette.js";
import { getSpendingBreakdown } from "../utils/financeCalculations.js";
import { getPeriodBounds, getDailyBuckets } from "../utils/periodRanges.js";
import { generateSpendingInsight } from "../utils/spendingInsight.js";

const PERIODS = [
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "lastMonth", label: "Last Month" },
  { key: "allTime", label: "All Time" },
];

export default function ExpenseAnalysis() {
  const { currentUser, transactions } = useApp();
  const [period, setPeriod] = useState("month");
  const [insight, setInsight] = useState("");
  const [insightLoading, setInsightLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    let cancelled = false;

    async function loadInsight() {
      setInsightLoading(true);
      const periodLabel = PERIODS.find((p) => p.key === period).label;
      const breakdown = getSpendingBreakdown(transactions, currentUser.id, getPeriodBounds(period));
      const readableBreakdown = {};
      CHART_CATEGORIES.forEach((cat) => {
        if (breakdown.buckets[cat.key] > 0) readableBreakdown[cat.label] = breakdown.buckets[cat.key];
      });

      try {
        const result = await generateSpendingInsight(periodLabel, readableBreakdown, breakdown.total);
        if (!cancelled) setInsight(result);
      } catch {
        if (!cancelled) setInsight("Keep an eye on your top spending category to stay on budget.");
      } finally {
        if (!cancelled) setInsightLoading(false);
      }
    }

    loadInsight();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, currentUser?.id]);

  if (!currentUser) return null;

  const dailyData = getDailyBuckets(transactions, currentUser.id, period);
  const breakdown = getSpendingBreakdown(transactions, currentUser.id, getPeriodBounds(period));
  const sortedCategories = CHART_CATEGORIES.map((cat) => ({
    ...cat,
    amount: breakdown.buckets[cat.key],
    pct: breakdown.total > 0 ? Math.round((breakdown.buckets[cat.key] / breakdown.total) * 100) : 0,
  }))
    .filter((cat) => cat.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const thisMonthTotal = getSpendingBreakdown(transactions, currentUser.id, getPeriodBounds("month")).total;
  const lastMonthTotal = getSpendingBreakdown(transactions, currentUser.id, getPeriodBounds("lastMonth")).total;
  const pctChange =
    lastMonthTotal > 0
      ? Math.round(((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100)
      : thisMonthTotal > 0
        ? 100
        : 0;

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Expense Analysis" />

      <div className="flex flex-col gap-4 p-5">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                period === p.key ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy" : "bg-white/10 border border-white/15 text-body-dark"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="glass-card-light p-4">
          <h2 className="font-semibold text-navy mb-2">Daily Spending</h2>
          {dailyData.every((d) => d.amount === 0) ? (
            <div className="h-[140px] flex items-center justify-center text-sm text-ink/40">
              No spending in this period
            </div>
          ) : (
            <DailySpendBarChart data={dailyData} />
          )}
        </div>

        <div className="glass-card-light p-4 flex flex-col gap-3">
          <h2 className="font-semibold text-navy">Category Breakdown</h2>
          {sortedCategories.length === 0 ? (
            <p className="text-sm text-ink/40 text-center py-4">No spending in this period</p>
          ) : (
            sortedCategories.map((cat) => (
              <div key={cat.key} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: cat.color }} />
                    <span className="text-ink/80">{cat.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink">{formatCurrency(cat.amount)}</span>
                    <span className="text-xs text-ink/40 w-9 text-right">{cat.pct}%</span>
                  </div>
                </div>
                <div className="h-1.5 bg-app-bg rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${cat.pct}%`, background: cat.color }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="glass-card p-4 flex gap-3" style={{ borderLeft: "4px solid #10B981" }}>
          <span className="text-gold shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3L13.6 8.4L19 10L13.6 11.6L12 17L10.4 11.6L5 10L10.4 8.4L12 3Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </span>
          <p className="text-sm text-body-dark">
            {insightLoading ? "Analysing your spending..." : insight}
          </p>
        </div>

        <div className="glass-balance-card p-4 flex items-center justify-between">
          <span className="text-subtext-dark text-sm">vs last month</span>
          <span className={`font-bold ${pctChange > 0 ? "text-red-400" : "text-emerald"}`}>
            {pctChange > 0 ? "+" : ""}
            {pctChange}% change in spending
          </span>
        </div>
      </div>
    </div>
  );
}
