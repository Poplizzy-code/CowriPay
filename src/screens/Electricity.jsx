import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import AmountKeypad from "../components/AmountKeypad.jsx";
import PurchaseFlow from "../components/PurchaseFlow.jsx";
import { formatCurrency } from "../utils/format.js";
import { appendDigit, appendDecimal, backspace, formatAmountDisplay, parseAmount } from "../utils/amountInput.js";
import { DISCOS, generateElectricityToken } from "../utils/billData.js";
import { checkSpendGuard } from "../utils/spendGuard.js";

export default function Electricity() {
  const { currentUser, transactions, updateBalance, addTransaction } = useApp();
  const navigate = useNavigate();

  const [disco, setDisco] = useState(DISCOS[0]);
  const [meterType, setMeterType] = useState("Prepaid");
  const [meterNumber, setMeterNumber] = useState("");
  const [rawAmount, setRawAmount] = useState("0");
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const amount = parseAmount(rawAmount);

  const updateAmount = (updater) => {
    setError("");
    setRawAmount((prev) => updater(prev));
  };

  const handleContinue = () => {
    if (!meterNumber.trim()) {
      setError("Enter your meter number");
      return;
    }
    if (amount <= 0) {
      setError("Enter an amount");
      return;
    }
    if (amount > currentUser.balance) {
      setError("Insufficient balance");
      return;
    }
    setError("");
    setShowConfirm(true);
  };

  const handleConfirm = (meta) => {
    const balanceBefore = currentUser.balance;
    const balanceAfter = balanceBefore - amount;
    const token = generateElectricityToken();

    updateBalance(currentUser.id, balanceAfter);
    const transaction = addTransaction({
      userId: currentUser.id,
      type: "debit",
      category: "bill_payment",
      description: `Electricity (${disco}) - ${meterNumber.trim()}`,
      amount,
      balanceBefore,
      balanceAfter,
      token,
      note: meta.note,
      pocketKey: meta.pocketKey,
      budgetCategory: meta.budgetCategory,
    });

    return { transaction, newBalance: balanceAfter, extra: token };
  };

  if (showConfirm) {
    return (
      <PurchaseFlow
        title="Electricity"
        onBack={() => setShowConfirm(false)}
        summary={[
          { label: "Disco", value: disco },
          { label: "Meter Type", value: meterType },
          { label: "Meter Number", value: meterNumber.trim() },
          { label: "Amount", value: formatCurrency(amount) },
        ]}
        amount={amount}
        initialNote={`${disco} Electricity`}
        pinSubtitle={`Confirm ${formatCurrency(amount)} ${disco} electricity payment`}
        expectedPin={currentUser.pin}
        onConfirm={handleConfirm}
        successMessage={(amt) => `${formatCurrency(amt)} Electricity Purchased`}
        successExtra={(token) => (
          <div className="glass-card px-4 py-3 mt-2">
            <p className="text-xs text-subtext-dark">Your token:</p>
            <p className="font-mono font-bold text-white tracking-wider">{token}</p>
          </div>
        )}
        spendGuard={{
          categoryLabel: "electricity",
          check: () => checkSpendGuard(transactions, currentUser.id, "bill_payment"),
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Electricity" />

      <div className="px-5 pt-4 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Disco</span>
          <select
            value={disco}
            onChange={(e) => setDisco(e.target.value)}
            className="input-glass text-sm"
          >
            {DISCOS.map((d) => (
              <option key={d} value={d} className="text-navy">
                {d}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Meter Type</span>
          <div className="flex gap-2">
            {["Prepaid", "Postpaid"].map((type) => (
              <button
                key={type}
                onClick={() => setMeterType(type)}
                className={`flex-1 py-2 rounded-full text-sm font-semibold ${
                  meterType === type ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy" : "bg-white/10 border border-white/15 text-body-dark"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Meter Number</span>
          <input
            inputMode="numeric"
            value={meterNumber}
            onChange={(e) => setMeterNumber(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter meter number"
            className="input-glass text-sm"
          />
        </label>
      </div>

      <div className="flex flex-col items-center justify-center py-5 px-5">
        <p className="text-4xl font-extrabold text-white">₦{formatAmountDisplay(rawAmount)}</p>
        {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
      </div>

      <div className="flex-1 flex flex-col justify-end gap-4 px-5 pb-6 pt-4">
        <AmountKeypad
          onDigit={(d) => updateAmount((prev) => appendDigit(prev, d))}
          onDecimal={() => updateAmount((prev) => appendDecimal(prev))}
          onDelete={() => updateAmount((prev) => backspace(prev))}
        />

        <button onClick={handleContinue} disabled={amount <= 0} className="w-full btn-primary disabled:opacity-40">
          Continue
        </button>
      </div>
    </div>
  );
}
