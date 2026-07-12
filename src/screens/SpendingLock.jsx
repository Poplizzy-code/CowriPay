import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import PinEntry from "../components/PinEntry.jsx";
import LoadingButton from "../components/LoadingButton.jsx";
import { formatCurrency, formatShortDate } from "../utils/format.js";

export default function SpendingLock() {
  const { currentUser, setSpendingLock } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stage, setStage] = useState("form");
  const [maxPerDay, setMaxPerDay] = useState("");
  const [lockUntil, setLockUntil] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [formError, setFormError] = useState("");
  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);

  if (!currentUser) return null;

  const aiName = currentUser.aiName || "AI Coach";
  const activeLock = currentUser.spendingLock;
  const isActive = activeLock?.active && new Date() < new Date(activeLock.lockUntil);

  if (isActive) {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Spending Lock" />
        <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 text-center">
          <span className="text-5xl">🔒</span>
          <p className="text-white font-bold text-lg">Spending Lock Active</p>
          <p className="text-sm text-subtext-dark">
            Max {formatCurrency(activeLock.maxPerDay)} per day, until {formatShortDate(activeLock.lockUntil)}.
          </p>
          <div className="glass-card p-4 mt-2">
            <p className="text-sm text-body-dark">
              {aiName} says: You set this lock on {formatShortDate(activeLock.setAt)} to protect your finances. It
              will automatically lift on {formatShortDate(activeLock.lockUntil)}. I'm not able to remove it early —
              and you made it that way on purpose. You've got this.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = () => {
    const amount = Number(maxPerDay);
    if (!amount || amount <= 0) {
      setFormError("Enter a valid daily limit.");
      return;
    }
    if (!lockUntil) {
      setFormError("Choose a date to lock until.");
      return;
    }
    if (new Date(lockUntil) <= new Date()) {
      setFormError("Choose a future date.");
      return;
    }
    if (!acknowledged) {
      setFormError("Please confirm you understand this cannot be undone.");
      return;
    }
    setFormError("");
    setStage("pin");
  };

  const handlePinComplete = (pin) => {
    if (pin !== currentUser.pin) {
      setPinError("Incorrect PIN");
      setAttempt((a) => a + 1);
      return;
    }
    setSpendingLock(currentUser.id, { maxPerDay: Number(maxPerDay), lockUntil });
    showToast("Spending lock activated.");
    navigate("/profile", { replace: true });
  };

  if (stage === "pin") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Spending Lock" onBack={() => setStage("form")} />
        <PinEntry
          resetKey={attempt}
          title="Enter PIN to confirm"
          subtitle="Confirm your spending lock"
          error={pinError}
          onComplete={handlePinComplete}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Set a Spending Lock" />
      <div className="flex-1 overflow-y-auto px-5 pb-8 flex flex-col gap-4 no-scrollbar">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Maximum amount per day: ₦</span>
          <input
            inputMode="numeric"
            value={maxPerDay}
            onChange={(e) => setMaxPerDay(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 10000"
            className="input-glass text-sm"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Lock until</span>
          <input
            type="date"
            value={lockUntil}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => setLockUntil(e.target.value)}
            className="input-glass text-sm"
          />
        </label>

        <div className="glass-card p-4 border border-red-400/40">
          <p className="text-sm text-body-dark leading-relaxed">
            Once set, this lock <span className="font-bold text-white">CANNOT be removed</span> until the date you
            choose. Not even {aiName} can remove it. Are you absolutely sure?
          </p>
        </div>

        <button
          onClick={() => setAcknowledged((v) => !v)}
          className="flex items-start gap-3 text-left"
        >
          <span
            className={`w-5 h-5 rounded shrink-0 border flex items-center justify-center mt-0.5 ${
              acknowledged ? "bg-gold border-gold" : "border-white/30"
            }`}
          >
            {acknowledged && (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M5 13L10 18L19 7" stroke="#0D2B55" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
          <span className="text-sm text-body-dark">I understand this lock cannot be removed early.</span>
        </button>

        {formError && <p className="text-xs text-red-400">{formError}</p>}

        <LoadingButton onClick={handleSubmit} className="w-full btn-danger py-3.5">
          Set Spending Lock
        </LoadingButton>
      </div>
    </div>
  );
}
