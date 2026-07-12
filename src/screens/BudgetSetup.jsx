import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import LoadingButton from "../components/LoadingButton.jsx";
import { BUDGET_POCKET_LIST } from "../utils/budgetCategorizer.js";
import { formatCurrency } from "../utils/format.js";

export default function BudgetSetup() {
  const { currentUser, activateBudget } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [pcts, setPcts] = useState(() => {
    const initial = {};
    BUDGET_POCKET_LIST.forEach((p) => {
      initial[p.key] = currentUser.budgetPockets?.[p.key]?.pct ?? p.defaultPct;
    });
    return initial;
  });

  if (!currentUser) return null;

  const income = currentUser.monthlyIncome || 0;
  const total = Object.values(pcts).reduce((sum, v) => sum + v, 0);
  const isValid = total === 100;

  const handleActivate = () => {
    const pockets = {};
    BUDGET_POCKET_LIST.forEach((p) => {
      pockets[p.key] = { pct: pcts[p.key] };
    });
    activateBudget(currentUser.id, pockets);
    showToast("Budget activated — tracking starts now.");
    navigate("/ai-coach", { replace: true });
  };

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Set Up Your Budget" />

      <div className="flex-1 overflow-y-auto px-5 pb-8 flex flex-col gap-4 no-scrollbar">
        <div className="glass-card p-4">
          <p className="text-xs text-subtext-dark uppercase tracking-wide">Monthly Income</p>
          <p className="text-2xl font-bold text-white mt-1">
            {income > 0 ? formatCurrency(income) : "Not set"}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {BUDGET_POCKET_LIST.map((pocket) => (
            <div key={pocket.key} className="glass-card p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">
                  {pocket.emoji} {pocket.label}
                </span>
                <span className="text-sm font-bold text-gold">{pcts[pocket.key]}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={pcts[pocket.key]}
                onChange={(e) =>
                  setPcts((prev) => ({ ...prev, [pocket.key]: Number(e.target.value) }))
                }
                className="w-full accent-gold"
              />
              <p className="text-xs text-subtext-dark">
                {pocket.label}: {pcts[pocket.key]}% = {formatCurrency((income * pcts[pocket.key]) / 100)}/month
              </p>
            </div>
          ))}
        </div>

        <div
          className={`glass-card p-4 flex items-center justify-between ${
            !isValid ? "border border-red-400/50" : ""
          }`}
        >
          <span className="text-sm font-medium text-body-dark">Total allocated</span>
          <span className={`font-bold ${isValid ? "text-emerald" : "text-red-400"}`}>{total}%</span>
        </div>
        {!isValid && (
          <p className="text-xs text-red-400 text-center -mt-2">
            {total > 100
              ? `You're over by ${total - 100}%. Reduce a pocket to reach 100%.`
              : `You have ${100 - total}% left to allocate.`}
          </p>
        )}

        <LoadingButton onClick={handleActivate} disabled={!isValid} className="w-full btn-primary disabled:opacity-40">
          Activate Budget
        </LoadingButton>
      </div>
    </div>
  );
}
