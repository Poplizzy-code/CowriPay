import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import PinEntry from "../components/PinEntry.jsx";
import { formatCurrency, formatShortDate } from "../utils/format.js";

const FREQUENCIES = ["Weekly", "Bi-weekly", "Monthly"];

export default function BusinessPayroll() {
  const { currentUser, businessAccounts, staff, payrollRuns, runPayroll, updateBusinessAccount } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const business = businessAccounts.find((b) => b.ownerUserId === currentUser?.id);
  const [stage, setStage] = useState("main");
  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [lastResult, setLastResult] = useState(null);

  if (!currentUser || !business) return null;

  const activeStaff = staff.filter((s) => s.businessAccountId === business.id && s.status === "active");
  const totalAmount = activeStaff.reduce((sum, s) => sum + Number(s.salary || 0), 0);
  const businessPayrolls = payrollRuns
    .filter((p) => p.businessAccountId === business.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const schedule = business.payrollSchedule || { frequency: "Monthly", nextDate: "" };
  const setSchedule = (updates) => updateBusinessAccount(business.id, { payrollSchedule: { ...schedule, ...updates } });

  const insufficientFunds = totalAmount > business.balance;

  const handlePinComplete = (pin) => {
    if (pin !== currentUser.pin) {
      setPinError("Incorrect PIN");
      setAttempt((a) => a + 1);
      return;
    }
    const result = runPayroll(business.id);
    if (!result.success) {
      setPinError("Something went wrong. Please try again.");
      setAttempt((a) => a + 1);
      return;
    }
    setLastResult(result.payrollRun);
    setStage("success");
  };

  if (stage === "success" && lastResult) {
    return (
      <div className="flex-1 flex flex-col px-6 animate-screen-in">
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald flex items-center justify-center animate-pop-in animate-success-pulse">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M5 13L10 18L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="font-bold text-lg text-white mt-2">Payroll Complete!</p>
          <p className="text-body-dark text-sm">
            {formatCurrency(lastResult.totalAmount)} paid to {lastResult.staffCount} staff member
            {lastResult.staffCount === 1 ? "" : "s"}.
          </p>
        </div>
        <button onClick={() => navigate("/business-dashboard", { replace: true })} className="w-full btn-primary mb-8">
          Back to Business Dashboard
        </button>
      </div>
    );
  }

  if (stage === "pin") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenBackHeader title="Payroll" onBack={() => setStage("run")} />
        <PinEntry
          resetKey={attempt}
          title="Enter PIN to confirm"
          subtitle={`Disburse ${formatCurrency(totalAmount)} to ${activeStaff.length} staff`}
          error={pinError}
          onComplete={handlePinComplete}
        />
      </div>
    );
  }

  if (stage === "run") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenBackHeader title="Run Payroll" onBack={() => setStage("main")} />
        <div className="flex-1 overflow-y-auto px-4 pb-6 flex flex-col gap-3 no-scrollbar">
          {activeStaff.map((s) => {
            const deductions = s.deductions || { pension: 0, tax: 0, loan: 0, custom: 0 };
            const deductionTotal = Object.values(deductions).reduce((sum, v) => sum + Number(v || 0), 0);
            const net = Math.max(0, Number(s.salary || 0) - deductionTotal);
            return (
              <div key={s.id} className="glass-card p-4 flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <p className="font-semibold text-white text-sm">{s.fullName}</p>
                  <p className="text-xs text-subtext-dark">{s.role}</p>
                </div>
                <Row label="Gross Salary" value={formatCurrency(s.salary)} />
                {deductionTotal > 0 && <Row label="Deductions" value={`-${formatCurrency(deductionTotal)}`} muted />}
                <div className="flex justify-between pt-1 border-t border-white/10">
                  <span className="text-xs font-semibold text-emerald">Net Pay</span>
                  <span className="text-sm font-bold text-emerald">{formatCurrency(net)}</span>
                </div>
              </div>
            );
          })}

          <div className="glass-balance-card p-4 flex flex-col gap-2 mt-2">
            <Row label="Total Disbursement" value={formatCurrency(totalAmount)} bold />
            <Row label="Business Wallet Balance" value={formatCurrency(business.balance)} />
          </div>

          {insufficientFunds && (
            <div className="glass-card p-4 border border-red-400/40">
              <p className="text-sm text-red-300">
                Your business wallet has {formatCurrency(business.balance)}. Payroll requires{" "}
                {formatCurrency(totalAmount)}. Please fund your business wallet first.
              </p>
            </div>
          )}

          <div className="flex-1" />

          {insufficientFunds ? (
            <button onClick={() => navigate("/business/fund")} className="w-full btn-primary">
              Fund Business Wallet
            </button>
          ) : (
            <button onClick={() => setStage("pin")} className="w-full btn-primary">
              Confirm Payroll
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="px-4 pt-5 pb-4 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="w-9 h-9 flex items-center justify-center rounded-full icon-circle-glass -ml-1"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="flex-1 font-semibold text-lg text-white">Payroll</h1>
        <button
          onClick={() => {
            if (activeStaff.length === 0) {
              showToast("Add active staff before running payroll.", "error");
              return;
            }
            setStage("run");
          }}
          className="btn-primary text-xs px-4 py-2.5"
        >
          Run Payroll
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-8 flex flex-col gap-4 no-scrollbar">
        <div className="glass-card p-4 flex flex-col gap-3">
          <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>Payroll Schedule</p>
          <div className="flex gap-2">
            {FREQUENCIES.map((f) => (
              <button
                key={f}
                onClick={() => setSchedule({ frequency: f })}
                className={`flex-1 py-2 rounded-full text-xs font-semibold ${
                  schedule.frequency === f
                    ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy"
                    : "bg-white/10 border border-white/15 text-body-dark"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-white/40">Next payroll date</span>
            <input
              type="date"
              value={schedule.nextDate || ""}
              onChange={(e) => setSchedule({ nextDate: e.target.value })}
              className="input-glass text-sm"
            />
          </label>

          <Row label="Total payroll amount" value={formatCurrency(totalAmount)} bold />
          <Row label="Staff count" value={String(activeStaff.length)} />
        </div>

        <button
          onClick={() => {
            if (activeStaff.length === 0) {
              showToast("Add active staff before running payroll.", "error");
              return;
            }
            setStage("run");
          }}
          className="w-full btn-primary py-3.5"
        >
          Run Payroll Now
        </button>

        <div className="flex flex-col gap-2">
          <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>Payroll History</p>
          {businessPayrolls.length === 0 ? (
            <p className="text-sm text-subtext-dark">No payroll runs yet.</p>
          ) : (
            businessPayrolls.map((p) => (
              <div key={p.id} className="glass-card p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">{formatShortDate(p.date)}</p>
                  <p className="text-xs text-subtext-dark">{p.staffCount} staff</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">{formatCurrency(p.totalAmount)}</p>
                  <span className="text-[10px] font-semibold text-emerald">Completed</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ScreenBackHeader({ title, onBack }) {
  return (
    <div className="px-4 pt-5 pb-4 flex items-center gap-3">
      <button
        onClick={onBack}
        aria-label="Go back"
        className="w-9 h-9 flex items-center justify-center rounded-full icon-circle-glass -ml-1"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M15 18L9 12L15 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <h1 className="font-semibold text-lg text-white">{title}</h1>
    </div>
  );
}

function Row({ label, value, bold, muted }) {
  return (
    <div className="flex justify-between text-sm gap-3">
      <span className="text-subtext-dark shrink-0">{label}</span>
      <span className={`text-right ${bold ? "font-bold text-white" : muted ? "text-red-300" : "font-medium text-white"}`}>
        {value}
      </span>
    </div>
  );
}
