import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import AmountEntryScreen from "../components/AmountEntryScreen.jsx";
import { formatCurrency } from "../utils/format.js";

export default function WithdrawFromSavings() {
  const { goalId } = useParams();
  const { currentUser, savingsGoals, withdrawFromSavings } = useApp();
  const navigate = useNavigate();

  const goal = savingsGoals.find((g) => g.id === goalId);

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
    else if (!goal || goal.planType === "locked") navigate("/save-invest", { replace: true });
  }, [currentUser, goal, navigate]);

  if (!currentUser || !goal || goal.planType === "locked") return null;

  const handleConfirm = (amount) => {
    const result = withdrawFromSavings({ userId: currentUser.id, goalId: goal.id, amount });
    return { transaction: result.transaction, newBalance: result.newBalance };
  };

  return (
    <AmountEntryScreen
      title={`Withdraw from ${goal.name}`}
      balanceLabel="Saved Amount"
      balance={goal.savedAmount}
      maxAmount={goal.savedAmount}
      maxAmountErrorText="You cannot withdraw more than the saved amount."
      primaryLabel="Withdraw"
      expectedPin={currentUser.pin}
      onConfirm={handleConfirm}
      successMessage={(amount) => `${formatCurrency(amount)} Withdrawn from ${goal.name}`}
      successSubMessage={(newBalance) => `Wallet balance: ${formatCurrency(newBalance)}`}
    />
  );
}
