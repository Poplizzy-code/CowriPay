import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import AmountKeypad from "../components/AmountKeypad.jsx";
import PurchaseFlow from "../components/PurchaseFlow.jsx";
import { formatCurrency } from "../utils/format.js";
import {
  appendDigit,
  appendDecimal,
  backspace,
  addChipAmount,
  formatAmountDisplay,
  parseAmount,
} from "../utils/amountInput.js";
import { BETTING_PROVIDERS } from "../utils/billData.js";
import { checkSpendGuard } from "../utils/spendGuard.js";

const QUICK_AMOUNTS = [500, 1000, 2000, 5000, 10000, 20000];

export default function Betting() {
  const { currentUser, transactions, updateBalance, addTransaction } = useApp();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(BETTING_PROVIDERS[0]);
  const [userId, setUserId] = useState("");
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
    if (!userId.trim()) {
      setError(`Enter your ${provider} user ID`);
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

    updateBalance(currentUser.id, balanceAfter);
    const transaction = addTransaction({
      userId: currentUser.id,
      type: "debit",
      category: "bill_payment",
      description: `${provider} Wallet Funding - ${userId.trim()}`,
      amount,
      balanceBefore,
      balanceAfter,
      note: meta.note,
      pocketKey: meta.pocketKey,
      budgetCategory: meta.budgetCategory,
    });

    return { transaction, newBalance: balanceAfter };
  };

  if (showConfirm) {
    return (
      <PurchaseFlow
        title="Betting"
        onBack={() => setShowConfirm(false)}
        summary={[
          { label: "Provider", value: provider },
          { label: "User ID", value: userId.trim() },
          { label: "Amount", value: formatCurrency(amount) },
        ]}
        amount={amount}
        initialNote={`${provider} funding`}
        pinSubtitle={`Confirm ${formatCurrency(amount)} ${provider} funding`}
        expectedPin={currentUser.pin}
        onConfirm={handleConfirm}
        successMessage={(amt) => `${formatCurrency(amt)} Sent to ${provider}`}
        spendGuard={{
          categoryLabel: "betting",
          check: () => checkSpendGuard(transactions, currentUser.id, "bill_payment"),
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Betting" />

      <div className="flex gap-2 px-5 pt-4 flex-wrap">
        {BETTING_PROVIDERS.map((p) => (
          <button
            key={p}
            onClick={() => setProvider(p)}
            className={`px-3.5 py-2 rounded-full text-sm font-semibold ${
              provider === p ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy" : "bg-white/10 border border-white/15 text-body-dark"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="px-5 pt-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">{provider} User ID</span>
          <input
            inputMode="numeric"
            value={userId}
            onChange={(e) => setUserId(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter your user ID"
            className="input-glass text-sm"
          />
        </label>
      </div>

      <div className="flex flex-col items-center justify-center py-5 px-5">
        <p className="text-4xl font-extrabold text-white">₦{formatAmountDisplay(rawAmount)}</p>
        {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
      </div>

      <div className="flex flex-wrap gap-2 px-5 justify-center">
        {QUICK_AMOUNTS.map((chip) => (
          <button
            key={chip}
            onClick={() => updateAmount((prev) => addChipAmount(prev, chip))}
            className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold"
          >
            ₦{chip.toLocaleString("en-NG")}
          </button>
        ))}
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
