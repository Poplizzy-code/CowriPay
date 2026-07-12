import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import PurchaseFlow from "../components/PurchaseFlow.jsx";
import { formatCurrency } from "../utils/format.js";
import { INTERNET_PROVIDERS, INTERNET_PACKAGES } from "../utils/billData.js";
import { checkSpendGuard } from "../utils/spendGuard.js";

export default function Internet() {
  const { currentUser, transactions, updateBalance, addTransaction } = useApp();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(INTERNET_PROVIDERS[0]);
  const [accountNumber, setAccountNumber] = useState("");
  const [error, setError] = useState("");
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const packages = INTERNET_PACKAGES[provider];

  const handleSelect = (pkg) => {
    if (!accountNumber.trim()) {
      setError("Enter your account number");
      return;
    }
    if (pkg.price > currentUser.balance) {
      setError("Insufficient balance for this package");
      return;
    }
    setError("");
    setSelectedPackage(pkg);
  };

  const handleConfirm = (meta) => {
    const balanceBefore = currentUser.balance;
    const balanceAfter = balanceBefore - selectedPackage.price;

    updateBalance(currentUser.id, balanceAfter);
    const transaction = addTransaction({
      userId: currentUser.id,
      type: "debit",
      category: "bill_payment",
      description: `${provider} ${selectedPackage.name} - ${accountNumber.trim()}`,
      amount: selectedPackage.price,
      balanceBefore,
      balanceAfter,
      note: meta.note,
      pocketKey: meta.pocketKey,
      budgetCategory: meta.budgetCategory,
    });

    return { transaction, newBalance: balanceAfter };
  };

  if (selectedPackage) {
    return (
      <PurchaseFlow
        title="Internet"
        onBack={() => setSelectedPackage(null)}
        summary={[
          { label: "Provider", value: provider },
          { label: "Account Number", value: accountNumber.trim() },
          { label: "Package", value: selectedPackage.name },
          { label: "Validity", value: selectedPackage.validity },
          { label: "Amount", value: formatCurrency(selectedPackage.price) },
        ]}
        amount={selectedPackage.price}
        initialNote={`${provider} Internet`}
        pinSubtitle={`Confirm ${provider} ${selectedPackage.name} subscription`}
        expectedPin={currentUser.pin}
        onConfirm={handleConfirm}
        successMessage={() => `${provider} ${selectedPackage.name} Subscription Successful`}
        spendGuard={{
          categoryLabel: "internet",
          check: () => checkSpendGuard(transactions, currentUser.id, "bill_payment"),
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Internet" />

      <div className="flex gap-2 px-5 pt-4">
        {INTERNET_PROVIDERS.map((p) => (
          <button
            key={p}
            onClick={() => setProvider(p)}
            className={`flex-1 py-2 rounded-full text-sm font-semibold ${
              provider === p ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy" : "bg-white/10 border border-white/15 text-body-dark"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="px-5 pt-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Account Number</span>
          <input
            inputMode="numeric"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter account number"
            className="input-glass text-sm"
          />
          {error && <span className="text-xs text-red-400">{error}</span>}
        </label>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6 flex flex-col gap-2.5 no-scrollbar">
        {packages.map((pkg) => (
          <div key={pkg.id} className="glass-card p-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-white">{pkg.name}</p>
              <p className="text-xs text-subtext-dark">
                Valid for {pkg.validity} · {formatCurrency(pkg.price)}
              </p>
            </div>
            <button
              onClick={() => handleSelect(pkg)}
              className="bg-gradient-to-br from-gold to-[#E8B84B] text-navy text-xs font-bold rounded-full px-4 py-2"
            >
              Select
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
