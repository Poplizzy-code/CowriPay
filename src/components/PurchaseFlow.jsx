import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ScreenHeader from "./ScreenHeader.jsx";
import PinEntry from "./PinEntry.jsx";
import BudgetDetailGate from "./BudgetDetailGate.jsx";
import { formatCurrency } from "../utils/format.js";

export default function PurchaseFlow({
  title,
  onBack,
  summary,
  amount,
  initialNote = "",
  pinSubtitle,
  expectedPin,
  onConfirm,
  confirmLabel = "Confirm & Pay",
  successMessage,
  successExtra,
  spendGuard,
}) {
  const navigate = useNavigate();
  const [stage, setStage] = useState("confirm");
  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [successData, setSuccessData] = useState(null);
  const [spendGuardInfo, setSpendGuardInfo] = useState(null);
  const [budgetMeta, setBudgetMeta] = useState(null);

  const handleBack = () => {
    if (stage === "pin") {
      setStage(spendGuardInfo ? "spendguard" : "detail");
      setPinError("");
    } else if (stage === "spendguard") {
      setStage("detail");
    } else if (stage === "detail") {
      setStage("confirm");
    } else {
      onBack();
    }
  };

  const proceedPastDetail = () => {
    if (spendGuard) {
      const result = spendGuard.check();
      if (result.triggered) {
        setSpendGuardInfo(result);
        setStage("spendguard");
        return;
      }
    }
    setStage("pin");
  };

  const handlePinComplete = (pin) => {
    if (pin !== expectedPin) {
      setPinError("Incorrect PIN");
      setAttempt((a) => a + 1);
      return;
    }

    const result = onConfirm(budgetMeta);
    setSuccessData({ reference: result.transaction.id, newBalance: result.newBalance, extra: result.extra });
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
          <p className="font-bold text-lg text-white mt-2">{successMessage(amount)}</p>
          {successExtra && successExtra(successData.extra)}
          <p className="text-xs text-white/35 mt-1">Ref: {successData.reference}</p>
        </div>
        <button
          onClick={() => navigate("/dashboard", { replace: true })}
          className="btn-secondary font-semibold py-3.5 mb-8"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (stage === "spendguard" && spendGuardInfo) {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title={title} onBack={handleBack} />
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <span className="text-4xl">⚠️</span>
          <p className="font-bold text-white">SpendGuard Alert</p>
          <p className="text-sm text-body-dark">
            You've made {spendGuardInfo.count} {spendGuard.categoryLabel} purchases this week
            totalling {formatCurrency(spendGuardInfo.totalAmount)}. This will be your{" "}
            {spendGuardInfo.count + 1}
            {ordinalSuffix(spendGuardInfo.count + 1)}. Proceed?
          </p>
        </div>
        <div className="flex flex-col gap-3 px-5 pb-8">
          <button onClick={() => setStage("pin")} className="w-full btn-danger py-3.5">
            Yes, proceed
          </button>
          <button onClick={() => navigate("/save-invest")} className="w-full btn-success py-3.5">
            Save it instead
          </button>
        </div>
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
          subtitle={pinSubtitle || `Confirm ${formatCurrency(amount)} payment`}
          error={pinError}
          onComplete={handlePinComplete}
        />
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
          onCancel={() => setStage("confirm")}
          onAllowed={(meta) => {
            setBudgetMeta(meta);
            proceedPastDetail();
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title={title} onBack={handleBack} />
      <div className="flex-1 flex flex-col p-5 gap-4">
        <div className="glass-card p-4 flex flex-col gap-3">
          {summary.map((row) => (
            <div key={row.label} className="flex justify-between text-sm gap-3">
              <span className="text-subtext-dark shrink-0">{row.label}</span>
              <span className="font-medium text-white text-right">{row.value}</span>
            </div>
          ))}
        </div>

        <div className="flex-1" />

        <button onClick={() => setStage("detail")} className="w-full btn-primary">
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}

function ordinalSuffix(n) {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return "th";
  switch (n % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}
