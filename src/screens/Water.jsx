import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import AmountKeypad from "../components/AmountKeypad.jsx";
import PurchaseFlow from "../components/PurchaseFlow.jsx";
import { formatCurrency } from "../utils/format.js";
import { appendDigit, appendDecimal, backspace, formatAmountDisplay, parseAmount } from "../utils/amountInput.js";
import { WATER_PROVIDERS } from "../utils/billData.js";
import { checkSpendGuard } from "../utils/spendGuard.js";

export default function Water() {
  const { currentUser, transactions, updateBalance, addTransaction } = useApp();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(WATER_PROVIDERS[0]);
  const [accountNumber, setAccountNumber] = useState("");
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
    if (!accountNumber.trim()) {
      setError("Enter your water account number");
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
      description: `${provider} - ${accountNumber.trim()}`,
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
        title="Water"
        onBack={() => setShowConfirm(false)}
        summary={[
          { label: "Provider", value: provider },
          { label: "Account Number", value: accountNumber.trim() },
          { label: "Amount", value: formatCurrency(amount) },
        ]}
        amount={amount}
        initialNote={`${provider} Water Bill`}
        pinSubtitle={`Confirm ${formatCurrency(amount)} water bill payment`}
        expectedPin={currentUser.pin}
        onConfirm={handleConfirm}
        successMessage={(amt) => `${formatCurrency(amt)} Water Bill Paid`}
        spendGuard={{
          categoryLabel: "water bills",
          check: () => checkSpendGuard(transactions, currentUser.id, "bill_payment"),
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Water" />

      <div className="px-5 pt-4 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Water Corporation</span>
          <select value={provider} onChange={(e) => setProvider(e.target.value)} className="input-glass text-sm">
            {WATER_PROVIDERS.map((p) => (
              <option key={p} value={p} className="text-navy">
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Account Number</span>
          <input
            inputMode="numeric"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter account number"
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
