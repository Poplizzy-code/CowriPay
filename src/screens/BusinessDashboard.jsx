import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import AccountSwitcher from "../components/AccountSwitcher.jsx";
import { formatCurrency, formatShortDate } from "../utils/format.js";
import { getMonthlySummary } from "../utils/financeCalculations.js";
import { getBusinessType } from "../utils/businessTypes.js";

export default function BusinessDashboard() {
  const { currentUser, activeAccount, businessAccounts, staff, payrollRuns, businessTransactions, switchAccount } =
    useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const myBusinesses = businessAccounts.filter((b) => b.ownerUserId === currentUser?.id);
  const business =
    (activeAccount?.type === "business" && businessAccounts.find((b) => b.id === activeAccount.id)) ||
    myBusinesses[0];

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
    else if (!business) navigate("/dashboard", { replace: true });
    else if (activeAccount?.id !== business.id) switchAccount(business.id);
  }, [currentUser, business, activeAccount, switchAccount, navigate]);

  if (!currentUser || !business) return null;

  const type = getBusinessType(business.businessType);
  const businessStaff = staff.filter((s) => s.businessAccountId === business.id);
  const businessPayrolls = payrollRuns
    .filter((p) => p.businessAccountId === business.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const lastPayroll = businessPayrolls[0];
  const { moneyOut } = getMonthlySummary(businessTransactions, business.id);

  const quickActions = [
    { label: "Pay Staff", to: "/business/payroll", emphasis: true },
    { label: "Add Staff", to: "/business/staff" },
    { label: "Request Payment", to: "/business/request-payment" },
    { label: "Business Transfer", to: "/business/transfer" },
    { label: "Generate Invoice", disabled: true },
    { label: "View Reports", to: "/business/reports" },
  ];

  return (
    <div className="flex-1 flex flex-col animate-screen-in">
      <div className="px-4 pt-6 pb-4 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <p className="font-bold text-white text-lg truncate">{business.businessName}</p>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold/20 text-gold shrink-0">
                {type.shortLabel}
              </span>
            </div>
            <button
              onClick={() => navigate("/business/settings")}
              aria-label="Business settings"
              className="w-9 h-9 rounded-full icon-circle-glass flex items-center justify-center shrink-0"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="white" strokeWidth="1.7" />
                <path
                  d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H4a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H10a1.65 1.65 0 001-1.51V4a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V10a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"
                  stroke="white"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <AccountSwitcher />
        </div>

        <div className="glass-balance-card p-4 flex flex-col gap-4">
          <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>Business Wallet</p>
          <div>
            <p className="text-display truncate">{formatCurrency(business.balance)}</p>
            <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.5)" }}>
              {business.accountNumber} · CowriPay Business
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/business/fund")} className="btn-primary flex-1 text-[14px] py-3 text-center">
              Add Funds
            </button>
            <button onClick={() => navigate("/business/withdraw")} className="btn-secondary flex-1 text-[14px] py-3 text-center">
              Withdraw
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 grid grid-cols-3 gap-2">
        <StatCard emoji="👥" label="Total Staff" value={String(businessStaff.length)} />
        <StatCard
          emoji="💼"
          label="Next Payroll"
          value={business.payrollSchedule?.nextDate ? formatShortDate(business.payrollSchedule.nextDate) : "Not scheduled"}
        />
        <StatCard emoji="📊" label="This Month" value={formatCurrency(moneyOut)} />
      </div>

      <div className="px-4 pt-5">
        <p className="text-label-caps mb-2" style={{ color: "var(--color-gold)" }}>Quick Actions</p>
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {quickActions.map((action) => (
            <button
              key={action.label}
              disabled={action.disabled}
              onClick={() => {
                if (action.disabled) {
                  showToast("Coming at launch", "info");
                  return;
                }
                navigate(action.to);
              }}
              className={`shrink-0 px-4 py-3 rounded-2xl text-sm font-semibold whitespace-nowrap ${
                action.disabled
                  ? "bg-white/5 text-white/30 border border-white/10"
                  : action.emphasis
                  ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy"
                  : "glass-card text-white"
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-5">
        <button
          onClick={() => navigate("/business/payroll")}
          className="w-full glass-card card-hover p-4 flex flex-col gap-1 text-left"
        >
          <p className="font-semibold text-white text-sm">Recent Payroll</p>
          {lastPayroll ? (
            <p className="text-xs text-subtext-dark">
              {formatShortDate(lastPayroll.date)} · {formatCurrency(lastPayroll.totalAmount)} · {lastPayroll.staffCount} staff
            </p>
          ) : (
            <p className="text-xs text-subtext-dark">No payroll runs yet</p>
          )}
          <p className="text-xs font-semibold text-gold mt-1">View all payroll history</p>
        </button>
      </div>

      <div className="px-4 pt-5 pb-8">
        <div className="glass-card p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-white text-sm">Staff</p>
            <button onClick={() => navigate("/business/staff")} className="text-xs font-semibold text-gold">
              Manage Staff →
            </button>
          </div>
          {businessStaff.length === 0 ? (
            <p className="text-xs text-subtext-dark">No staff added yet</p>
          ) : (
            <div className="flex gap-3">
              {businessStaff.slice(0, 3).map((s) => (
                <div key={s.id} className="flex flex-col items-center gap-1.5">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-gold to-[#E8B84B] text-navy flex items-center justify-center font-bold text-sm">
                    {initials(s.fullName)}
                  </div>
                  <span className="text-[10px] text-body-dark text-center max-w-[64px] truncate">
                    {s.fullName.split(" ")[0]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ emoji, label, value }) {
  return (
    <div className="glass-card p-3 flex flex-col gap-1">
      <span className="text-lg">{emoji}</span>
      <span className="text-[10px] text-subtext-dark leading-tight">{label}</span>
      <span className="text-xs font-bold text-white leading-tight truncate">{value}</span>
    </div>
  );
}

function initials(name) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase() : parts[0].slice(0, 2).toUpperCase();
}
