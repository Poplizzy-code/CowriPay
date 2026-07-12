import { useApp } from "../context/AppContext.jsx";
import AmountEntryScreen from "../components/AmountEntryScreen.jsx";
import { formatCurrency } from "../utils/format.js";

export default function BusinessFundWallet() {
  const { currentUser, businessAccounts, updateBusinessBalance, addBusinessTransaction } = useApp();
  const business = businessAccounts.find((b) => b.ownerUserId === currentUser?.id);

  if (!currentUser || !business) return null;

  const handleConfirm = (amount) => {
    const balanceBefore = business.balance;
    const balanceAfter = balanceBefore + amount;

    updateBusinessBalance(business.id, balanceAfter);
    const transaction = addBusinessTransaction({
      userId: business.id,
      type: "credit",
      category: "business_funding",
      description: "Business Wallet Funding",
      amount,
      balanceBefore,
      balanceAfter,
    });

    return { transaction, newBalance: balanceAfter };
  };

  return (
    <AmountEntryScreen
      title="Add Funds"
      balanceLabel="Business Wallet Balance"
      balance={business.balance}
      primaryLabel="Add Funds"
      expectedPin={currentUser.pin}
      onConfirm={handleConfirm}
      successMessage={(amount) => `${formatCurrency(amount)} Successfully Added`}
      successSubMessage={(newBalance) => `New business balance: ${formatCurrency(newBalance)}`}
      dashboardPath="/business-dashboard"
    />
  );
}
