import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { suggestCategory, BUDGET_POCKET_LIST } from "../utils/budgetCategorizer.js";
import { checkTransactionAllowed } from "../utils/budgetEngine.js";
import { formatCurrency } from "../utils/format.js";

export default function BudgetDetailGate({ amount, initialNote = "", onCancel, onAllowed }) {
  const { currentUser, transactions } = useApp();
  const aiName = currentUser.aiName || "AI Coach";

  const [note, setNote] = useState(initialNote);
  const [suggestion, setSuggestion] = useState(() => suggestCategory(initialNote));
  const [pocketKey, setPocketKey] = useState(() => suggestCategory(initialNote)?.pocketKey || null);
  const [blocked, setBlocked] = useState(null);

  const handleNoteChange = (value) => {
    setNote(value);
    const s = suggestCategory(value);
    setSuggestion(s);
    setPocketKey(s?.pocketKey || null);
  };

  const attempt = (key) => {
    const result = checkTransactionAllowed({ user: currentUser, transactions, amount, pocketKey: key });
    if (!result.allowed) {
      setBlocked({ ...result, pocketKey: key });
      return;
    }
    setBlocked(null);
    const selectedLabel =
      key === suggestion?.pocketKey ? suggestion.label : BUDGET_POCKET_LIST.find((p) => p.key === key)?.label ?? null;
    onAllowed({ note: note.trim(), pocketKey: key, budgetCategory: selectedLabel });
  };

  const canContinue = note.trim().length >= 3 && Boolean(pocketKey);

  if (blocked?.blockedBy === "lock") {
    return (
      <BlockCard aiName={aiName} onBack={onCancel}>
        {blocked.reason} Not even {aiName} can lift this early — you set it that way on purpose.
      </BlockCard>
    );
  }

  if (blocked?.blockedBy === "cap") {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1, 1);
    const dateLabel = nextMonth.toLocaleDateString("en-GB", { day: "2-digit", month: "long" });
    return (
      <BlockCard aiName={aiName} onBack={onCancel}>
        You set a {formatCurrency(currentUser.spendingCap.amount)} monthly spending limit. You've reached it. All
        transfers are paused until {dateLabel}. You did this to protect yourself — stay strong.
      </BlockCard>
    );
  }

  if (blocked?.blockedBy === "pocket") {
    const pocket = BUDGET_POCKET_LIST.find((p) => p.key === blocked.pocketKey);
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 text-center animate-screen-in">
        <span className="text-4xl">{pocket?.emoji || "🚫"}</span>
        <p className="text-white font-semibold">
          {aiName} says: Your {pocket?.label} pocket for this month is used up (
          {formatCurrency(blocked.spent)} / {formatCurrency(blocked.allocated)}).
        </p>
        <p className="text-sm text-subtext-dark">
          This transfer cannot be processed from your {pocket?.label.toLowerCase()} budget. Would you like to use
          your Miscellaneous pocket instead?
        </p>
        <div className="w-full flex flex-col gap-3 mt-2">
          {blocked.pocketKey !== "misc" && (
            <button onClick={() => attempt("misc")} className="w-full btn-primary">
              Use Miscellaneous
            </button>
          )}
          <button onClick={onCancel} className="w-full btn-secondary py-3.5">
            Cancel transfer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-5 gap-4 animate-screen-in">
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-subtext-dark">
          What is this payment for? (helps {aiName} track your budget)
        </span>
        <input
          value={note}
          onChange={(e) => handleNoteChange(e.target.value)}
          placeholder="e.g. Rent, Suya, DSTV subscription"
          className="input-glass text-sm"
          autoFocus
        />
      </div>

      {suggestion && (
        <div className="flex flex-col gap-2">
          <span className="text-xs text-white/40">Category</span>
          <div className="flex flex-wrap gap-2">
            {BUDGET_POCKET_LIST.map((pocket) => (
              <button
                key={pocket.key}
                onClick={() => setPocketKey(pocket.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  pocketKey === pocket.key
                    ? "bg-gold/15 border-gold text-white"
                    : "bg-white/5 border-white/15 text-body-dark"
                }`}
              >
                {pocket.emoji} {pocket.key === suggestion.pocketKey ? suggestion.label : pocket.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1" />

      <button onClick={() => attempt(pocketKey)} disabled={!canContinue} className="w-full btn-primary disabled:opacity-40">
        Continue
      </button>
    </div>
  );
}

function BlockCard({ aiName, onBack, children }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 text-center animate-screen-in">
      <span className="text-4xl">🔒</span>
      <p className="text-white font-semibold">{aiName} says:</p>
      <p className="text-sm text-subtext-dark">{children}</p>
      <button onClick={onBack} className="w-full btn-secondary py-3.5 mt-2">
        Go Back
      </button>
    </div>
  );
}
