import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import NetworkSelector from "../components/NetworkSelector.jsx";
import AmountKeypad from "../components/AmountKeypad.jsx";
import PurchaseFlow from "../components/PurchaseFlow.jsx";
import { formatCurrency } from "../utils/format.js";
import { appendDigit, appendDecimal, backspace, addChipAmount, formatAmountDisplay, parseAmount } from "../utils/amountInput.js";
import { NETWORKS, AIRTIME_QUICK_AMOUNTS } from "../utils/billData.js";
import { checkSpendGuard } from "../utils/spendGuard.js";

export default function Airtime() {
  const { currentUser, transactions, updateBalance, addTransaction } = useApp();
  const navigate = useNavigate();

  const [network, setNetwork] = useState("mtn");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [rawAmount, setRawAmount] = useState("0");
  const [amountError, setAmountError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const amount = parseAmount(rawAmount);
  const networkLabel = NETWORKS.find((n) => n.id === network).label;

  const updateAmount = (updater) => {
    setAmountError("");
    setRawAmount((prev) => updater(prev));
  };

  const handleContinue = () => {
    if (!phone.trim()) {
      setAmountError("Enter a phone number");
      return;
    }
    if (amount <= 0) {
      setAmountError("Enter an amount");
      return;
    }
    if (amount > currentUser.balance) {
      setAmountError("Insufficient balance");
      return;
    }
    setAmountError("");
    setShowConfirm(true);
  };

  const handleConfirm = (meta) => {
    const balanceBefore = currentUser.balance;
    const balanceAfter = balanceBefore - amount;

    updateBalance(currentUser.id, balanceAfter);
    const transaction = addTransaction({
      userId: currentUser.id,
      type: "debit",
      category: "airtime",
      description: `${networkLabel} Airtime - ${phone.trim()}`,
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
        title="Buy Airtime"
        onBack={() => setShowConfirm(false)}
        summary={[
          { label: "Network", value: networkLabel },
          { label: "Phone Number", value: phone.trim() },
          { label: "Amount", value: formatCurrency(amount) },
        ]}
        amount={amount}
        initialNote={`${networkLabel} Airtime`}
        pinSubtitle={`Confirm ${formatCurrency(amount)} ${networkLabel} airtime`}
        expectedPin={currentUser.pin}
        onConfirm={handleConfirm}
        successMessage={(amt) => `${formatCurrency(amt)} Airtime Purchased`}
        spendGuard={{
          categoryLabel: "airtime",
          check: () => checkSpendGuard(transactions, currentUser.id, "airtime"),
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Buy Airtime" />
      <NetworkSelector value={network} onChange={setNetwork} />

      <div className="px-5 pt-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Phone Number</span>
          <input
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
            placeholder="080XXXXXXXX"
            className="input-glass text-sm"
          />
        </label>
      </div>

      <div className="flex flex-col items-center justify-center py-5 px-5">
        <p className="text-4xl font-extrabold text-white">₦{formatAmountDisplay(rawAmount)}</p>
        {amountError && <p className="text-sm text-red-400 mt-2">{amountError}</p>}
      </div>

      <div className="flex flex-wrap gap-2 px-5 justify-center">
        {AIRTIME_QUICK_AMOUNTS.map((chip) => (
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
          Buy Airtime
        </button>
      </div>
    </div>
  );
}
