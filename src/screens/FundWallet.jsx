import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import AmountEntryScreen from "../components/AmountEntryScreen.jsx";
import { formatCurrency } from "../utils/format.js";

export default function FundWallet() {
  const { currentUser, updateBalance, addTransaction } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const handleConfirm = (amount) => {
    const balanceBefore = currentUser.balance;
    const balanceAfter = balanceBefore + amount;

    updateBalance(currentUser.id, balanceAfter);
    const transaction = addTransaction({
      userId: currentUser.id,
      type: "credit",
      category: "wallet_funding",
      description: "Wallet Funding",
      amount,
      balanceBefore,
      balanceAfter,
    });

    return { transaction, newBalance: balanceAfter };
  };

  return (
    <AmountEntryScreen
      title="Fund Wallet"
      balanceLabel="Current Balance"
      balance={currentUser.balance}
      primaryLabel="Fund Wallet"
      expectedPin={currentUser.pin}
      onConfirm={handleConfirm}
      successMessage={(amount) => `${formatCurrency(amount)} Successfully Added`}
      successSubMessage={(newBalance) => `New balance: ${formatCurrency(newBalance)}`}
    />
  );
}
