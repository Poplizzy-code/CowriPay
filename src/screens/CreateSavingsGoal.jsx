import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import AmountKeypad from "../components/AmountKeypad.jsx";
import PinEntry from "../components/PinEntry.jsx";
import { formatAmountDisplay, parseAmount, appendDigit, appendDecimal, backspace } from "../utils/amountInput.js";
import { GOAL_EMOJIS } from "../utils/savingsEmojis.js";
import { suggestAutoSavePlan, describeAutoSaveSchedule, WEEKDAYS } from "../utils/savingsPlanner.js";
import { formatCurrency, formatShortDate } from "../utils/format.js";

const FREQUENCIES = ["Daily", "Weekly", "Monthly"];
const MONTH_DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

export default function CreateSavingsGoal() {
  const { currentUser, createSavingsGoal } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const aiName = currentUser?.aiName || "AI Coach";

  const [stage, setStage] = useState("form");
  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [rawAmount, setRawAmount] = useState("0");
  const [targetDate, setTargetDate] = useState("");
  const [planType, setPlanType] = useState("flexible");
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [frequency, setFrequency] = useState("Weekly");
  const [anchorDay, setAnchorDay] = useState(null);
  const [autoSaveAmount, setAutoSaveAmount] = useState("");
  const [amountTouched, setAmountTouched] = useState(false);
  const [anchorTouched, setAnchorTouched] = useState(false);
  const [error, setError] = useState("");

  const targetAmount = parseAmount(rawAmount);

  const suggestion = useMemo(() => {
    if (targetAmount <= 0 || !targetDate) return null;
    return suggestAutoSavePlan({
      targetAmount,
      targetDate,
      monthlyIncome: currentUser?.monthlyIncome || 0,
    });
  }, [targetAmount, targetDate, currentUser?.monthlyIncome]);

  // Follow the AI suggestion automatically until the user manually edits amount/frequency/day.
  useEffect(() => {
    if (!suggestion) return;
    setFrequency(suggestion.frequency);
    if (!amountTouched) setAutoSaveAmount(String(suggestion.amount));
    if (!anchorTouched) setAnchorDay(suggestion.anchorDay);
  }, [suggestion, amountTouched, anchorTouched]);

  const updateAmount = (updater) => {
    setError("");
    setRawAmount((prev) => updater(prev));
  };

  const resolvedAnchorDay = frequency === "Weekly" ? anchorDay ?? 1 : frequency === "Monthly" ? anchorDay ?? 1 : null;

  const handleContinue = () => {
    if (!name.trim()) {
      setError("Enter a goal name");
      return;
    }
    if (!emoji) {
      setError("Pick an emoji for your goal");
      return;
    }
    if (targetAmount <= 0) {
      setError("Enter a target amount");
      return;
    }
    if (!targetDate) {
      setError("Select a target/payout date");
      return;
    }
    if (autoSaveEnabled && (Number(autoSaveAmount) || 0) <= 0) {
      setError("Enter an auto-save amount, or turn auto-save off");
      return;
    }
    setError("");
    setStage("pin");
  };

  const handlePinComplete = (pin) => {
    if (pin !== currentUser.pin) {
      setPinError("Incorrect PIN");
      setAttempt((a) => a + 1);
      return;
    }

    const result = createSavingsGoal({
      userId: currentUser.id,
      name: name.trim(),
      emoji,
      targetAmount,
      targetDate,
      planType,
      autoSave: autoSaveEnabled
        ? { enabled: true, frequency, anchorDay: resolvedAnchorDay, amount: Number(autoSaveAmount) || 0 }
        : null,
    });

    if (result.success) {
      showToast(`"${name.trim()}" savings goal created!`);
      navigate("/save-invest", { replace: true });
    }
  };

  if (stage === "pin") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Confirm with PIN" onBack={() => setStage("form")} />
        <PinEntry
          resetKey={attempt}
          title="Enter PIN to confirm"
          subtitle={`Set up "${name.trim()}" savings goal`}
          error={pinError}
          onComplete={handlePinComplete}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Create Savings Goal" />

      <div className="flex-1 flex flex-col p-5 gap-5">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Goal Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. New Laptop"
            className="input-glass text-sm"
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Choose an Emoji</span>
          <div className="grid grid-cols-4 gap-2">
            {GOAL_EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                className={`text-2xl py-2.5 rounded-xl ${
                  emoji === e ? "bg-white/15 ring-2 ring-gold" : "bg-white/5 border border-white/10"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="text-sm font-medium text-subtext-dark self-start">Target Amount</span>
          <p className="text-3xl font-extrabold text-white">₦{formatAmountDisplay(rawAmount)}</p>
          <AmountKeypad
            onDigit={(d) => updateAmount((prev) => appendDigit(prev, d))}
            onDecimal={() => updateAmount((prev) => appendDecimal(prev))}
            onDelete={() => updateAmount((prev) => backspace(prev))}
          />
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Target / Payout Date</span>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
            className="input-glass text-sm"
          />
          <p className="text-xs text-white/35">
            On this date, whatever you've saved is automatically paid back to your wallet.
          </p>
        </label>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-subtext-dark">Auto-save</span>
            <p className="text-xs text-white/35 mt-0.5">
              {autoSaveEnabled
                ? `${aiName} will debit your wallet automatically`
                : "You'll add money to this goal manually"}
            </p>
          </div>
          <button
            onClick={() => setAutoSaveEnabled((v) => !v)}
            className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${
              autoSaveEnabled ? "bg-emerald" : "bg-white/15"
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                autoSaveEnabled ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {autoSaveEnabled && (
          <div className="flex flex-col gap-3 -mt-2">
            {suggestion && (
              <div className="glass-card p-3.5 flex flex-col gap-1">
                <p className="text-xs text-body-dark leading-relaxed">
                  💡 {aiName} suggests saving{" "}
                  <span className="font-semibold text-gold">{formatCurrency(Number(autoSaveAmount) || suggestion.amount)}</span>{" "}
                  {describeAutoSaveSchedule(frequency, resolvedAnchorDay)} to reach this goal by{" "}
                  {formatShortDate(targetDate)}.
                </p>
                {suggestion.tight && (
                  <p className="text-xs text-orange-300">
                    That's about {suggestion.pctOfIncome}% of your monthly income — consider a longer target date
                    if this feels like a stretch.
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-2">
              {FREQUENCIES.map((f) => (
                <button
                  key={f}
                  onClick={() => setFrequency(f)}
                  className={`flex-1 py-2 rounded-full text-xs font-semibold ${
                    frequency === f ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy" : "bg-white/10 border border-white/15 text-body-dark"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {frequency === "Weekly" && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs text-white/40">Which day?</span>
                <div className="flex gap-1.5">
                  {WEEKDAYS.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => {
                        setAnchorTouched(true);
                        setAnchorDay(d.value);
                      }}
                      className={`flex-1 py-2 rounded-lg text-[11px] font-semibold ${
                        resolvedAnchorDay === d.value
                          ? "bg-gold/20 border border-gold text-white"
                          : "bg-white/5 border border-white/15 text-body-dark"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {frequency === "Monthly" && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs text-white/40">Which day of the month?</span>
                <div className="grid grid-cols-7 gap-1.5">
                  {MONTH_DAYS.map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        setAnchorTouched(true);
                        setAnchorDay(d);
                      }}
                      className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                        resolvedAnchorDay === d
                          ? "bg-gold/20 border border-gold text-white"
                          : "bg-white/5 border border-white/15 text-body-dark"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-subtext-dark">Auto-save Amount</span>
              <input
                inputMode="numeric"
                value={autoSaveAmount}
                onChange={(e) => {
                  setAmountTouched(true);
                  setAutoSaveAmount(e.target.value.replace(/\D/g, ""));
                }}
                placeholder="e.g. 2000"
                className="input-glass text-sm"
              />
            </label>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Plan Type</span>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setPlanType("flexible")}
              className={`text-left rounded-xl p-3 border ${
                planType === "flexible" ? "border-gold bg-gold/10" : "border-white/15 bg-white/5"
              }`}
            >
              <p className="font-semibold text-white text-sm">Flexible</p>
              <p className="text-xs text-subtext-dark">Withdraw anytime · 8% p.a.</p>
            </button>
            <button
              onClick={() => setPlanType("locked")}
              className={`text-left rounded-xl p-3 border ${
                planType === "locked" ? "border-gold bg-gold/10" : "border-white/15 bg-white/5"
              }`}
            >
              <p className="font-semibold text-white text-sm">Locked</p>
              <p className="text-xs text-subtext-dark">Can't withdraw early · 15% p.a.</p>
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button onClick={handleContinue} className="w-full btn-primary mb-4">
          Continue
        </button>
      </div>
    </div>
  );
}
