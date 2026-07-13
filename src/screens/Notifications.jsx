import { useMemo } from "react";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import TransactionIcon from "../components/TransactionIcon.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { formatCurrency, formatRelativeTime } from "../utils/format.js";

export default function Notifications() {
  const { currentUser, transactions } = useApp();
  const aiName = currentUser?.aiName || "AI Coach";

  const items = useMemo(() => {
    if (!currentUser) return [];

    const txItems = transactions
      .filter((t) => t.userId === currentUser.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((tx) => ({
        id: tx.id,
        category: tx.category,
        title: tx.description,
        subtitle:
          tx.type === "credit"
            ? `+${formatCurrency(tx.amount)} received`
            : `-${formatCurrency(tx.amount)} paid`,
        tone: tx.type === "credit" ? "emerald" : "default",
        date: tx.date,
      }));

    const welcome = {
      id: "welcome",
      category: "other",
      title: "Welcome to CowriPay!",
      subtitle: `${aiName} is ready to help you manage your money.`,
      tone: "default",
      date: currentUser.createdAt,
    };

    return [...txItems, welcome];
  }, [currentUser, transactions, aiName]);

  if (!currentUser) return null;

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Notifications" />
      <div className="flex-1 px-4 py-2">
        {items.length === 0 ? (
          <EmptyState type="transactions" title="No notifications yet" subtitle="Your activity will show up here." />
        ) : (
          <div className="glass-card px-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="w-full flex items-center gap-3 py-3 border-b border-white/10 last:border-b-0 text-left"
              >
                <TransactionIcon category={item.category} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{item.title}</p>
                  <p
                    className="text-xs truncate"
                    style={{ color: item.tone === "emerald" ? "#10B981" : "rgba(255,255,255,0.5)" }}
                  >
                    {item.subtitle}
                  </p>
                </div>
                <span className="text-[11px] text-white/35 shrink-0">{formatRelativeTime(item.date)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
