import { formatCurrency, formatShortDate } from "../utils/format.js";

export default function InvestmentCard({ investment }) {
  const start = new Date(investment.startDate).getTime();
  const maturity = new Date(investment.maturityDate).getTime();
  const now = Date.now();
  const pct = Math.min(100, Math.max(0, Math.round(((now - start) / (maturity - start)) * 100)));

  return (
    <div className="glass-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="font-semibold text-white">{formatCurrency(investment.amount)}</p>
        <span className="text-xs text-subtext-dark">{investment.planLabel}</span>
      </div>

      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-gold rounded-full" style={{ width: `${pct}%` }} />
      </div>

      <div className="flex justify-between text-xs text-subtext-dark">
        <span>Start: {formatShortDate(investment.startDate)}</span>
        <span>Matures: {formatShortDate(investment.maturityDate)}</span>
      </div>

      <p className="text-xs text-emerald font-semibold">
        Projected return: {formatCurrency(investment.projectedTotal)} ({investment.rate}% p.a.)
      </p>
    </div>
  );
}
