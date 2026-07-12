import { useEffect, useMemo, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import TransactionRow from "../components/TransactionRow.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { SkeletonCards, SkeletonList } from "../components/Skeleton.jsx";
import { formatCurrency, isThisMonth, groupByDay } from "../utils/format.js";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "in", label: "Money In" },
  { key: "out", label: "Money Out" },
  { key: "bills", label: "Bills" },
  { key: "airtime", label: "Airtime" },
  { key: "savings", label: "Savings" },
];

function matchesFilter(tx, filterKey) {
  switch (filterKey) {
    case "in":
      return tx.type === "credit";
    case "out":
      return tx.type === "debit";
    case "bills":
      return tx.category === "bill_payment" || tx.category === "bills";
    case "airtime":
      return tx.category === "airtime" || tx.category === "data";
    case "savings":
      return tx.category === "savings";
    default:
      return true;
  }
}

export default function AllTransactions() {
  const { currentUser, transactions } = useApp();
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  const userTransactions = useMemo(() => {
    if (!currentUser) return [];
    return transactions
      .filter((t) => t.userId === currentUser.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, currentUser]);

  const monthSummary = useMemo(() => {
    const monthTx = userTransactions.filter((t) => isThisMonth(t.date));
    const spent = monthTx.filter((t) => t.type === "debit").reduce((sum, t) => sum + t.amount, 0);
    const received = monthTx.filter((t) => t.type === "credit").reduce((sum, t) => sum + t.amount, 0);
    return { spent, received, net: received - spent };
  }, [userTransactions]);

  const filteredTransactions = useMemo(
    () => userTransactions.filter((t) => matchesFilter(t, filter)),
    [userTransactions, filter]
  );

  const groups = useMemo(() => groupByDay(filteredTransactions), [filteredTransactions]);

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Transactions" />

      <div className="px-4 pt-2">
        {loading ? (
          <SkeletonCards count={3} />
        ) : (
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            <SummaryCard label="Spent" value={monthSummary.spent} tone="down" />
            <SummaryCard label="Received" value={monthSummary.received} tone="up" />
            <SummaryCard label="Net" value={monthSummary.net} tone={monthSummary.net >= 0 ? "up" : "down"} />
          </div>
        )}
      </div>

      <div className="px-4 pt-4 flex gap-2 overflow-x-auto no-scrollbar">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
              filter === f.key ? "bg-gold/15 border-gold text-white" : "bg-white/5 border-white/15 text-body-dark"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex-1 px-4 py-4">
        {loading ? (
          <SkeletonList rows={5} />
        ) : filteredTransactions.length === 0 ? (
          <EmptyState
            type="transactions"
            title="No transactions yet"
            subtitle="Make your first transfer."
          />
        ) : (
          <div className="flex flex-col gap-5">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="text-label-caps mb-2" style={{ color: "var(--color-gold)" }}>
                  {group.label}
                </p>
                <div className="glass-card px-4">
                  {group.items.map((tx) => (
                    <TransactionRow key={tx.id} tx={tx} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, tone }) {
  return (
    <div className="glass-card shrink-0 px-4 py-3 min-w-[132px]">
      <p className="text-[10px] text-subtext-dark uppercase tracking-wide">{label}</p>
      <p className={`text-sm font-bold mt-1 ${tone === "up" ? "text-emerald" : "text-red-400"}`}>
        {tone === "up" ? "+" : "-"}
        {formatCurrency(Math.abs(value))}
      </p>
    </div>
  );
}
