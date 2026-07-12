import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ScreenHeader from "./ScreenHeader.jsx";
import AmountKeypad from "./AmountKeypad.jsx";
import PinEntry from "./PinEntry.jsx";
import BudgetDetailGate from "./BudgetDetailGate.jsx";
import { formatCurrency } from "../utils/format.js";
import {
  appendDigit,
  appendDecimal,
  backspace,
  addChipAmount,
  formatAmountDisplay,
  parseAmount,
} from "../utils/amountInput.js";

const DEFAULT_QUICK_AMOUNTS = [1000, 5000, 10000, 20000, 50000, 100000];

export default function AmountEntryScreen({
  title,
  balanceLabel,
  balance,
  maxAmount,
  maxAmountErrorText = "Insufficient balance",
  quickAmounts = DEFAULT_QUICK_AMOUNTS,
  primaryLabel,
  noteText,
  requireBudgetDetail = false,
  initialNote = "",
  expectedPin,
  onConfirm,
  successMessage,
  successSubMessage,
  dashboardPath = "/dashboard",
}) {
  const navigate = useNavigate();
  const [stage, setStage] = useState("amount");
  const [rawAmount, setRawAmount] = useState("0");
  const [amountError, setAmountError] = useState("");
  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [successData, setSuccessData] = useState(null);
  const [budgetMeta, setBudgetMeta] = useState(null);

  const amount = parseAmount(rawAmount);

  const updateAmount = (updater) => {
    setAmountError("");
    setRawAmount((prev) => updater(prev));
  };

  const handlePrimary = () => {
    if (amount <= 0) {
      setAmountError("Enter an amount");
      return;
    }
    if (maxAmount !== undefined && amount > maxAmount) {
      setAmountError(maxAmountErrorText);
      return;
    }
    setAmountError("");
    setStage(requireBudgetDetail ? "detail" : "pin");
  };

  const handleBack = () => {
    if (stage === "pin") {
      setStage(requireBudgetDetail ? "detail" : "amount");
      setPinError("");
    } else if (stage === "detail") {
      setStage("amount");
    } else {
      navigate(-1);
    }
  };

  const handlePinComplete = (pin) => {
    if (pin !== expectedPin) {
      setPinError("Incorrect PIN");
      setAttempt((a) => a + 1);
      return;
    }

    setPinError("");
    const result = onConfirm(amount, budgetMeta);
    setSuccessData({ amount, reference: result.transaction.id, newBalance: result.newBalance });
    setStage("success");
  };

  if (stage === "success" && successData) {
    return (
      <div className="flex-1 flex flex-col px-6 animate-screen-in">
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald flex items-center justify-center animate-pop-in animate-success-pulse">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M5 13L10 18L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="font-bold text-lg text-white mt-2">
            {successMessage(successData.amount)}
          </p>
          {successSubMessage && (
            <p className="text-sm text-subtext-dark">{successSubMessage(successData.newBalance)}</p>
          )}
          <p className="text-xs text-white/35 mt-1">Ref: {successData.reference}</p>
        </div>
        <button
          onClick={() => navigate(dashboardPath, { replace: true })}
          className="btn-secondary font-semibold py-3.5 mb-8"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (stage === "detail") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title={title} onBack={handleBack} />
        <BudgetDetailGate
          amount={amount}
          initialNote={initialNote}
          onCancel={() => setStage("amount")}
          onAllowed={(meta) => {
            setBudgetMeta(meta);
            setStage("pin");
          }}
        />
      </div>
    );
  }

  if (stage === "pin") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title={title} onBack={handleBack} />
        <PinEntry
          resetKey={attempt}
          title="Enter PIN to confirm"
          subtitle={`Confirm ${formatCurrency(amount)} ${primaryLabel.toLowerCase()}`}
          error={pinError}
          onComplete={handlePinComplete}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title={title} onBack={handleBack} />

      <div className="px-5 pt-4">
        <div className="glass-card px-4 py-3 flex justify-between items-center">
          <span className="text-sm text-subtext-dark">{balanceLabel}</span>
          <span className="font-semibold text-white">{formatCurrency(balance)}</span>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-6 px-5">
        <p className="text-4xl font-extrabold text-white">₦{formatAmountDisplay(rawAmount)}</p>
        {amountError && <p className="text-sm text-red-400 mt-2">{amountError}</p>}
      </div>

      <div className="flex flex-wrap gap-2 px-5 justify-center">
        {quickAmounts.map((chip) => (
          <button
            key={chip}
            onClick={() => updateAmount((prev) => addChipAmount(prev, chip))}
            className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold"
          >
            +{formatCurrency(chip).replace(".00", "")}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col justify-end gap-4 px-5 pb-6 pt-4">
        <AmountKeypad
          onDigit={(d) => updateAmount((prev) => appendDigit(prev, d))}
          onDecimal={() => updateAmount((prev) => appendDecimal(prev))}
          onDelete={() => updateAmount((prev) => backspace(prev))}
        />

        {noteText && <p className="text-xs text-white/35 text-center">{noteText}</p>}

        <button
          onClick={handlePrimary}
          disabled={amount <= 0}
          className="w-full btn-primary disabled:opacity-40"
        >
          {primaryLabel}
        </button>
      </div>
    </div>
  );
}
