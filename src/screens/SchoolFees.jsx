import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import AmountKeypad from "../components/AmountKeypad.jsx";
import PurchaseFlow from "../components/PurchaseFlow.jsx";
import { formatCurrency } from "../utils/format.js";
import { appendDigit, appendDecimal, backspace, formatAmountDisplay, parseAmount } from "../utils/amountInput.js";
import { checkSpendGuard } from "../utils/spendGuard.js";

export default function SchoolFees() {
  const { currentUser, transactions, updateBalance, addTransaction } = useApp();
  const navigate = useNavigate();

  const [schoolName, setSchoolName] = useState("");
  const [studentName, setStudentName] = useState("");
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
    if (!schoolName.trim()) {
      setError("Enter the school name");
      return;
    }
    if (!studentName.trim()) {
      setError("Enter the student's name or ID");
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
      description: `School Fees — ${schoolName.trim()} (${studentName.trim()})`,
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
        title="School Fees"
        onBack={() => setShowConfirm(false)}
        summary={[
          { label: "School", value: schoolName.trim() },
          { label: "Student", value: studentName.trim() },
          { label: "Amount", value: formatCurrency(amount) },
        ]}
        amount={amount}
        initialNote={`School fees — ${schoolName.trim()}`}
        pinSubtitle={`Confirm ${formatCurrency(amount)} school fees payment`}
        expectedPin={currentUser.pin}
        onConfirm={handleConfirm}
        successMessage={(amt) => `${formatCurrency(amt)} School Fees Paid`}
        spendGuard={{
          categoryLabel: "school fees",
          check: () => checkSpendGuard(transactions, currentUser.id, "bill_payment"),
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="School Fees" />

      <div className="px-5 pt-4 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">School Name</span>
          <input
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            placeholder="e.g. Corona Schools, Lekki"
            className="input-glass text-sm"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Student Name / ID</span>
          <input
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g. Tolu Bankole or Admission No."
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
