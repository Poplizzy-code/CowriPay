import { useNavigate } from "react-router-dom";
import { formatCurrency, formatShortDate } from "../utils/format.js";
import { describeAutoSaveSchedule } from "../utils/savingsPlanner.js";

export default function SavingsGoalCard({ goal }) {
  const navigate = useNavigate();
  const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
  const isCompleted = goal.status === "completed";

  return (
    <div className="glass-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-2xl shrink-0">{goal.emoji}</span>
          <div className="min-w-0">
            <p className="font-semibold text-white truncate">{goal.name}</p>
            <p className="text-xs text-subtext-dark truncate">
              {isCompleted
                ? `${formatCurrency(goal.savedAmount)} paid out to your wallet`
                : `${formatCurrency(goal.savedAmount)} of ${formatCurrency(goal.targetAmount)}`}
            </p>
          </div>
        </div>
        {isCompleted ? (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald/15 text-emerald shrink-0">
            ✓ Completed
          </span>
        ) : (
          <span className="text-xs font-semibold text-emerald shrink-0">{pct}%</span>
        )}
      </div>

      {!isCompleted && (
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-emerald rounded-full" style={{ width: `${pct}%` }} />
        </div>
      )}

      <div className="flex justify-between text-xs text-subtext-dark">
        <span>{isCompleted ? "Paid out" : "Target"}: {formatShortDate(goal.targetDate)}</span>
        <span>{goal.interestRate}% p.a.</span>
      </div>

      {!isCompleted && goal.autoSave?.enabled && (
        <div className="flex items-center gap-1.5 text-[11px] text-emerald">
          <span>🤖</span>
          <span>
            Auto-saving {formatCurrency(goal.autoSave.amount)}{" "}
            {describeAutoSaveSchedule(goal.autoSave.frequency, goal.autoSave.anchorDay)}
            {goal.nextAutoSaveDate ? ` · next ${formatShortDate(goal.nextAutoSaveDate)}` : ""}
          </span>
        </div>
      )}

      {!isCompleted && (
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/savings/${goal.id}/add`)}
            className="flex-1 bg-gradient-to-br from-gold to-[#E8B84B] text-navy text-xs font-bold rounded-full py-2.5"
          >
            Add Money
          </button>
          {goal.planType === "flexible" ? (
            <button
              onClick={() => navigate(`/savings/${goal.id}/withdraw`)}
              className="flex-1 border border-white/30 text-white text-xs font-semibold rounded-full py-2.5"
            >
              Withdraw
            </button>
          ) : (
            <div className="flex-1 flex items-center justify-center gap-1 text-xs text-white/40">
              🔒 Until {formatShortDate(goal.targetDate)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
