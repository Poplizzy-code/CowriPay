import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import AmountEntryScreen from "../components/AmountEntryScreen.jsx";
import { formatCurrency } from "../utils/format.js";

export default function AddToSavings() {
  const { goalId } = useParams();
  const { currentUser, savingsGoals, addToSavings } = useApp();
  const navigate = useNavigate();

  const goal = savingsGoals.find((g) => g.id === goalId);

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
    else if (!goal) navigate("/save-invest", { replace: true });
  }, [currentUser, goal, navigate]);

  if (!currentUser || !goal) return null;

  const handleConfirm = (amount) => {
    const result = addToSavings({ userId: currentUser.id, goalId: goal.id, amount });
    return { transaction: result.transaction, newBalance: result.newBalance };
  };

  return (
    <AmountEntryScreen
      title={`Add to ${goal.name}`}
      balanceLabel="Wallet Balance"
      balance={currentUser.balance}
      maxAmount={currentUser.balance}
      primaryLabel="Add Money"
      expectedPin={currentUser.pin}
      onConfirm={handleConfirm}
      successMessage={(amount) => `${formatCurrency(amount)} Added to ${goal.name}`}
      successSubMessage={(newBalance) => `Wallet balance: ${formatCurrency(newBalance)}`}
    />
  );
}
