import { useApp } from "../context/AppContext.jsx";
import AmountEntryScreen from "../components/AmountEntryScreen.jsx";
import { formatCurrency } from "../utils/format.js";

export default function BusinessWithdraw() {
  const { currentUser, businessAccounts, updateBusinessBalance, addBusinessTransaction } = useApp();
  const business = businessAccounts.find((b) => b.ownerUserId === currentUser?.id);

  if (!currentUser || !business) return null;

  const handleConfirm = (amount, budgetMeta) => {
    const balanceBefore = business.balance;
    const balanceAfter = balanceBefore - amount;

    updateBusinessBalance(business.id, balanceAfter);
    const transaction = addBusinessTransaction({
      userId: business.id,
      type: "debit",
      category: "withdrawal",
      description: "Business Wallet Withdrawal",
      amount,
      note: budgetMeta?.note,
      pocketKey: budgetMeta?.pocketKey,
      budgetCategory: budgetMeta?.budgetCategory,
      balanceBefore,
      balanceAfter,
    });

    return { transaction, newBalance: balanceAfter };
  };

  return (
    <AmountEntryScreen
      title="Withdraw"
      balanceLabel="Business Wallet Balance"
      balance={business.balance}
      maxAmount={business.balance}
      maxAmountErrorText="You cannot withdraw more than your business wallet balance."
      primaryLabel="Send to Bank"
      requireBudgetDetail
      expectedPin={currentUser.pin}
      onConfirm={handleConfirm}
      successMessage={(amount) => `${formatCurrency(amount)} Successfully Sent to Bank`}
      successSubMessage={(newBalance) => `New business balance: ${formatCurrency(newBalance)}`}
      dashboardPath="/business-dashboard"
    />
  );
}
