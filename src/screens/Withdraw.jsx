import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import AmountEntryScreen from "../components/AmountEntryScreen.jsx";
import { formatCurrency } from "../utils/format.js";

export default function Withdraw() {
  const { currentUser, updateBalance, addTransaction } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const handleConfirm = (amount, meta) => {
    const balanceBefore = currentUser.balance;
    const balanceAfter = balanceBefore - amount;

    updateBalance(currentUser.id, balanceAfter);
    const transaction = addTransaction({
      userId: currentUser.id,
      type: "debit",
      category: "withdrawal",
      description: "Wallet Withdrawal",
      amount,
      balanceBefore,
      balanceAfter,
      note: meta.note,
      pocketKey: meta.pocketKey,
      budgetCategory: meta.budgetCategory,
    });

    return { transaction, newBalance: balanceAfter };
  };

  return (
    <AmountEntryScreen
      title="Send to Bank"
      balanceLabel="Available Balance"
      balance={currentUser.balance}
      maxAmount={currentUser.balance}
      maxAmountErrorText="You cannot send more than your available balance."
      primaryLabel="Send to Bank"
      noteText="In full launch, this sends directly to your linked bank account."
      requireBudgetDetail
      expectedPin={currentUser.pin}
      onConfirm={handleConfirm}
      successMessage={(amount) => `${formatCurrency(amount)} Successfully Sent to Bank`}
      successSubMessage={(newBalance) => `New balance: ${formatCurrency(newBalance)}`}
    />
  );
}
