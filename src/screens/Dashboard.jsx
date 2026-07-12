import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { formatCurrency, formatShortDate, getGreeting } from "../utils/format.js";
import { usePullToRefresh } from "../hooks/usePullToRefresh.js";
import { getWalletTotal, getSavingsTotal, getInvestmentsTotal } from "../utils/financeCalculations.js";
import { getWeeklyCheckIn } from "../utils/weeklyCheckIn.js";
import CowrieLogo from "../components/CowrieLogo.jsx";
import Spinner from "../components/Spinner.jsx";
import AccountSwitcher from "../components/AccountSwitcher.jsx";

const BILL_ICONS = [
  {
    label: "Airtime",
    to: "/airtime",
    color: "#10B981",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="7" y="2" width="10" height="20" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <line x1="10" y1="18" x2="14" y2="18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Data",
    to: "/data",
    color: "#3B82F6",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M4 18V14M9 18V10M14 18V6M19 18V3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Electricity",
    to: "/bills/electricity",
    color: "#C9922B",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M13 2L4 14H11L10 22L20 9H13L13 2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
  {
    label: "Cable TV",
    to: "/bills/cable-tv",
    color: "#8B5CF6",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <line x1="8" y1="22" x2="16" y2="22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M8 3L12 6L16 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
  {
    label: "Water",
    to: "/bills/water",
    color: "#06B6D4",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3C12 3 5 11 5 15.5C5 19.09 8.13 22 12 22C15.87 22 19 19.09 19 15.5C19 11 12 3 12 3Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    ),
  },
  {
    label: "Internet",
    to: "/bills/internet",
    color: "#F97316",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M3 12H21M12 3C14.5 5.7 15.8 8.8 15.8 12C15.8 15.2 14.5 18.3 12 21C9.5 18.3 8.2 15.2 8.2 12C8.2 8.8 9.5 5.7 12 3Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
        />
      </svg>
    ),
  },
  {
    label: "School Fees",
    to: "/bills/school-fees",
    color: "#0D2B55",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M12 3L22 8L12 13L2 8L12 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill="none" />
        <path
          d="M6 10.5V15.5C6 15.5 8.5 18 12 18C15.5 18 18 15.5 18 15.5V10.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
        <line x1="22" y1="8" x2="22" y2="14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Betting",
    to: "/bills/betting",
    color: "#EF4444",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="1.3" fill="currentColor" />
      </svg>
    ),
  },
];

function getFinancialInsight(wallet, savings, investments) {
  const total = wallet + savings + investments;
  if (total === 0) {
    return "Add money to your wallet to start building your financial picture. 💡";
  }
  if (savings === 0 && investments === 0) {
    return "You haven't started saving yet — even a small amount weekly adds up. 💡";
  }
  const savingsPct = Math.round((savings / total) * 100);
  const investPct = Math.round((investments / total) * 100);
  if (savingsPct >= investPct) {
    return `Your savings are ${savingsPct}% of your total balance. 💡`;
  }
  return `Your investments make up ${investPct}% of your total balance. 💡`;
}

export default function Dashboard() {
  const { currentUser, transactions, savingsGoals, investments } = useApp();
  const navigate = useNavigate();
  const [balanceHidden, setBalanceHidden] = useState(false);

  const refresh = useCallback(() => new Promise((resolve) => setTimeout(resolve, 500)), []);
  const { pullDistance, refreshing, handlers } = usePullToRefresh(refresh);
  const [dismissedCheckIns, setDismissedCheckIns] = useLocalStorage("cowripay_dismissed_checkins", {});
  const [dismissedNudges, setDismissedNudges] = useLocalStorage("cowripay_dismissed_nudges", {});

  useEffect(() => {
    if (!currentUser) {
      navigate("/", { replace: true });
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const firstName = currentUser.fullName.split(" ")[0];
  const aiName = currentUser.aiName || "AI Coach";
  const hasNotifications = transactions.some((t) => t.userId === currentUser.id);

  const wallet = getWalletTotal(currentUser);
  const savingsTotal = getSavingsTotal(savingsGoals, currentUser.id);
  const investmentsTotal = getInvestmentsTotal(investments, currentUser.id);
  const insight = getFinancialInsight(wallet, savingsTotal, investmentsTotal);

  const lockActive = Boolean(currentUser.spendingLock?.active) && new Date() < new Date(currentUser.spendingLock.lockUntil);

  const weekKey = new Date().toISOString().split("T")[0];
  const rawCheckIn = getWeeklyCheckIn(currentUser, transactions);
  const checkIn = rawCheckIn && dismissedCheckIns[currentUser.id] !== weekKey ? rawCheckIn : null;

  const userTxCount = transactions.filter((t) => t.userId === currentUser.id).length;
  const nudgeKey = `${currentUser.id}_income`;
  const budgetNudgeKey = `${currentUser.id}_budget`;
  const showIncomeNudge = currentUser.monthlyIncome === 0 && !dismissedNudges[nudgeKey];
  const showBudgetNudge =
    !showIncomeNudge && !currentUser.budgetPockets && userTxCount >= 3 && !dismissedNudges[budgetNudgeKey];

  return (
    <div className="flex-1 flex flex-col relative animate-screen-in" {...handlers}>
      <div
        className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center transition-opacity"
        style={{ top: 8, opacity: pullDistance > 10 || refreshing ? 1 : 0 }}
      >
        <Spinner size={22} color="#ffffff" />
      </div>

      <div
        className="flex-1 flex flex-col"
        style={{
          transform: `translateY(${refreshing ? 48 : pullDistance}px)`,
          transition: pullDistance === 0 || refreshing ? "transform 0.3s ease-out" : "none",
        }}
      >
        <div className="px-4 pt-6 pb-4 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CowrieLogo size={24} />
                <span className="font-bold text-gold text-base tracking-tight">CowriPay</span>
              </div>
              <button
                onClick={() => navigate("/notifications")}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-full icon-circle-glass flex items-center justify-center"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 10C6 6.7 8.7 4 12 4C15.3 4 18 6.7 18 10V14L20 17H4L6 14V10Z"
                    stroke="white"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <path d="M10 20C10.5 20.8 11.2 21.2 12 21.2C12.8 21.2 13.5 20.8 14 20" stroke="white" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
                {hasNotifications && (
                  <span
                    className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500"
                    style={{ border: "1.5px solid #0D2B55" }}
                  />
                )}
              </button>
            </div>

            <p className="text-white text-[18px] font-semibold">
              {getGreeting()},{" "}
              <button
                onClick={() => navigate("/profile")}
                className="underline decoration-white/30 underline-offset-2"
              >
                {firstName}
              </button>{" "}
              👋
            </p>

            <AccountSwitcher />
          </div>

          <div className="glass-balance-card p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>
                CowriPay Balance
              </p>
              <button
                onClick={() => setBalanceHidden((v) => !v)}
                aria-label={balanceHidden ? "Show balance" : "Hide balance"}
                className="text-white/70"
              >
                {balanceHidden ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M3 3L21 21" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    <path
                      d="M9.9 5.2C10.6 5 11.3 5 12 5C17 5 21 12 21 12C20.4 13.1 19.5 14.4 18.4 15.5M6.6 6.6C4.3 8.1 3 12 3 12C3 12 7 19 12 19C13.5 19 14.8 18.4 15.9 17.6"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3 12C3 12 7 5 12 5C17 5 21 12 21 12C21 12 17 19 12 19C7 19 3 12 3 12Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                      fill="none"
                    />
                    <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.7" fill="none" />
                  </svg>
                )}
              </button>
            </div>

            <div>
              <p className="text-display truncate">
                {balanceHidden ? "*******" : formatCurrency(currentUser.balance)}
              </p>
              <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.5)" }}>
                {currentUser.accountNumber} · CowriPay
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/fund-wallet")}
                className="btn-primary flex-1 text-[14px] py-3 text-center"
              >
                Fund Wallet
              </button>
              <button
                onClick={() => navigate("/transactions")}
                className="btn-secondary flex-1 text-[14px] py-3 text-center"
              >
                Transactions
              </button>
            </div>
          </div>
        </div>

        {lockActive && (
          <div className="px-4 pb-1">
            <div className="rounded-2xl px-4 py-3 flex items-center gap-2" style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)" }}>
              <span className="text-lg">🔒</span>
              <p className="text-xs font-semibold text-red-300">
                Spending Lock active until {formatShortDate(currentUser.spendingLock.lockUntil)}
              </p>
            </div>
          </div>
        )}

        {checkIn && (
          <div className="px-4 pb-1">
            <div className="glass-card p-4 flex items-start gap-3 relative">
              <button
                onClick={() => setDismissedCheckIns((prev) => ({ ...prev, [currentUser.id]: weekKey }))}
                aria-label="Dismiss"
                className="absolute top-2 right-2 text-white/40 text-xs w-6 h-6 flex items-center justify-center"
              >
                ✕
              </button>
              <button
                onClick={() => navigate("/ai-coach", { state: { checkInPrompt: checkIn.message } })}
                className="flex-1 flex items-start gap-3 text-left pr-4"
              >
                <div className="w-9 h-9 rounded-full icon-circle-glass flex items-center justify-center shrink-0 text-gold">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3L13.6 8.4L19 10L13.6 11.6L12 17L10.4 11.6L5 10L10.4 8.4L12 3Z"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </svg>
                </div>
                <p className="text-xs text-body-dark leading-relaxed">{checkIn.message}</p>
              </button>
            </div>
          </div>
        )}

        {showIncomeNudge && (
          <div className="px-4 pb-1">
            <div className="glass-card p-4 flex items-start gap-3 relative">
              <button
                onClick={() => setDismissedNudges((prev) => ({ ...prev, [nudgeKey]: true }))}
                aria-label="Dismiss"
                className="absolute top-2 right-2 text-white/40 text-xs w-6 h-6 flex items-center justify-center"
              >
                ✕
              </button>
              <button
                onClick={() => navigate("/ai-coach")}
                className="flex-1 flex items-start gap-3 text-left pr-4"
              >
                <span className="text-xl shrink-0">💡</span>
                <div>
                  <p className="text-sm font-semibold text-white">Set your monthly income</p>
                  <p className="text-xs text-subtext-dark mt-0.5">
                    {aiName} can build you a smarter budget once income is set.
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {showBudgetNudge && (
          <div className="px-4 pb-1">
            <div className="glass-card p-4 flex items-start gap-3 relative">
              <button
                onClick={() => setDismissedNudges((prev) => ({ ...prev, [budgetNudgeKey]: true }))}
                aria-label="Dismiss"
                className="absolute top-2 right-2 text-white/40 text-xs w-6 h-6 flex items-center justify-center"
              >
                ✕
              </button>
              <button
                onClick={() => navigate("/budget-setup")}
                className="flex-1 flex items-start gap-3 text-left pr-4"
              >
                <span className="text-xl shrink-0">🎯</span>
                <div>
                  <p className="text-sm font-semibold text-white">Activate your budget</p>
                  <p className="text-xs text-subtext-dark mt-0.5">
                    You've made a few transactions — set up budget pockets to track them automatically.
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        <div className="px-4 pt-5 flex flex-col gap-3">
          <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>
            Quick Transfer
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => navigate("/send-money")} className="flex flex-col items-center gap-1.5">
              <div className="w-14 h-14 rounded-full bg-navy flex items-center justify-center">
                <CowrieLogo size={26} />
              </div>
              <span className="text-[12px] font-medium text-white text-center">To CowriPay</span>
              <span className="text-[10px] text-center" style={{ color: "rgba(255,255,255,0.45)" }}>
                Instant transfer
              </span>
            </button>

            <div
              role="button"
              aria-disabled="true"
              tabIndex={-1}
              className="flex flex-col items-center gap-1.5 opacity-60"
              style={{ cursor: "not-allowed" }}
            >
              <div className="w-14 h-14 rounded-full bg-navy flex items-center justify-center relative overflow-hidden text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="10" width="18" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M4 10L12 4L20 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <line x1="7" y1="13" x2="7" y2="16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="12" y1="13" x2="12" y2="16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="17" y1="13" x2="17" y2="16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <span className="text-[7px] font-semibold text-white text-center leading-tight px-1">
                    Coming
                    <br />
                    soon
                  </span>
                </div>
              </div>
              <span className="text-[12px] font-medium text-white text-center">To Bank</span>
              <span className="text-[10px] text-center" style={{ color: "rgba(255,255,255,0.45)" }}>
                Other banks
              </span>
            </div>

            <button onClick={() => navigate("/withdraw")} className="flex flex-col items-center gap-1.5">
              <div className="w-14 h-14 rounded-full bg-navy flex items-center justify-center text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 4V15M12 15L7 10M12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4 17V19C4 19.5523 4.44772 20 5 20H19C19.5523 20 20 19.5523 20 19V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-[12px] font-medium text-white text-center">Withdraw</span>
              <span className="text-[10px] text-center" style={{ color: "rgba(255,255,255,0.45)" }}>
                To your wallet
              </span>
            </button>
          </div>
        </div>

        <div className="px-4 pt-5">
          <div
            role="button"
            tabIndex={0}
            onClick={() => navigate("/finance-overview")}
            onKeyDown={(e) => e.key === "Enter" && navigate("/finance-overview")}
            className="glass-card card-hover p-4 flex flex-col gap-4 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <p className="font-semibold text-white text-sm">Your Financial Picture</p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/ai-coach");
                }}
                aria-label={`Ask ${aiName}`}
                className="flex items-center gap-1 text-emerald"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 3L13.6 8.4L19 10L13.6 11.6L12 17L10.4 11.6L5 10L10.4 8.4L12 3Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
                <span className="text-xs font-semibold">Ask {aiName}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#C9922B" }} />
                  <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                    Wallet
                  </span>
                </div>
                <p className="text-xs font-bold text-white truncate">{formatCurrency(wallet)}</p>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#10B981" }} />
                  <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                    Savings
                  </span>
                </div>
                <p className="text-xs font-bold text-white truncate">{formatCurrency(savingsTotal)}</p>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#5B7FB0" }} />
                  <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                    Investments
                  </span>
                </div>
                <p className="text-xs font-bold text-white truncate">{formatCurrency(investmentsTotal)}</p>
              </div>
            </div>

            <p className="text-emerald text-[11px] italic">{insight}</p>
          </div>
        </div>

        <div className="px-4 pt-5 flex flex-col gap-3">
          <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>
            Pay Bills
          </p>
          <div className="glass-card p-4 grid grid-cols-4 gap-y-4">
            {BILL_ICONS.map((b) => (
              <button
                key={b.label}
                onClick={() => navigate(b.to)}
                className="flex flex-col items-center gap-1.5"
              >
                <div
                  className="w-12 h-12 rounded-full icon-circle-glass flex items-center justify-center"
                  style={{ color: b.color }}
                >
                  {b.icon}
                </div>
                <span className="text-[10px] font-medium text-body-dark text-center leading-tight">{b.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 pt-5 pb-8">
          <button
            onClick={() => navigate("/invest-in-cowripay")}
            className="w-full glass-card card-hover p-4 flex items-center gap-4 text-left relative overflow-hidden"
            style={{ borderLeft: "3px solid rgba(16,185,129,0.6)" }}
          >
            <div
              className="absolute -left-6 top-1/2 -translate-y-1/2 w-24 h-24 rounded-full opacity-30 pointer-events-none"
              style={{ background: "#10B981", filter: "blur(28px)" }}
            />
            <div className="shimmer-sweep" />
            <div className="shrink-0 z-10">
              <CowrieLogo size={48} />
            </div>
            <div className="flex-1 min-w-0 z-10">
              <p className="font-semibold text-white text-sm">Own the Platform, Not Just an Account</p>
              <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.7)" }}>
                Be a founder — CowriPay is heading to the NSE
              </p>
              <p className="text-xs font-semibold text-emerald mt-1.5">Learn more →</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
