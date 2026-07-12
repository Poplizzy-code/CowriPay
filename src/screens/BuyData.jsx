import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import NetworkSelector from "../components/NetworkSelector.jsx";
import PurchaseFlow from "../components/PurchaseFlow.jsx";
import { formatCurrency } from "../utils/format.js";
import { NETWORKS, DATA_BUNDLES } from "../utils/billData.js";
import { checkSpendGuard } from "../utils/spendGuard.js";

export default function BuyData() {
  const { currentUser, transactions, updateBalance, addTransaction } = useApp();
  const navigate = useNavigate();

  const [network, setNetwork] = useState("mtn");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [phoneError, setPhoneError] = useState("");
  const [selectedBundle, setSelectedBundle] = useState(null);

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const networkLabel = NETWORKS.find((n) => n.id === network).label;

  const handleSelect = (bundle) => {
    if (!phone.trim()) {
      setPhoneError("Enter a phone number");
      return;
    }
    if (bundle.price > currentUser.balance) {
      setPhoneError("Insufficient balance for this bundle");
      return;
    }
    setPhoneError("");
    setSelectedBundle(bundle);
  };

  const handleConfirm = (meta) => {
    const balanceBefore = currentUser.balance;
    const balanceAfter = balanceBefore - selectedBundle.price;

    updateBalance(currentUser.id, balanceAfter);
    const transaction = addTransaction({
      userId: currentUser.id,
      type: "debit",
      category: "data",
      description: `${selectedBundle.size} ${networkLabel} Data - ${phone.trim()}`,
      amount: selectedBundle.price,
      balanceBefore,
      balanceAfter,
      note: meta.note,
      pocketKey: meta.pocketKey,
      budgetCategory: meta.budgetCategory,
    });

    return { transaction, newBalance: balanceAfter };
  };

  if (selectedBundle) {
    return (
      <PurchaseFlow
        title="Buy Data"
        onBack={() => setSelectedBundle(null)}
        summary={[
          { label: "Network", value: networkLabel },
          { label: "Phone Number", value: phone.trim() },
          { label: "Bundle", value: selectedBundle.size },
          { label: "Validity", value: selectedBundle.validity },
          { label: "Amount", value: formatCurrency(selectedBundle.price) },
        ]}
        amount={selectedBundle.price}
        initialNote={`${networkLabel} ${selectedBundle.size} Data`}
        pinSubtitle={`Confirm ${networkLabel} ${selectedBundle.size} data purchase`}
        expectedPin={currentUser.pin}
        onConfirm={handleConfirm}
        successMessage={() => `${selectedBundle.size} Data Purchased`}
        spendGuard={{
          categoryLabel: "data",
          check: () => checkSpendGuard(transactions, currentUser.id, "data"),
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Buy Data" />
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
          {phoneError && <span className="text-xs text-red-400">{phoneError}</span>}
        </label>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6 flex flex-col gap-2.5 no-scrollbar">
        {DATA_BUNDLES.map((bundle) => (
          <div key={bundle.id} className="glass-card p-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-white">{bundle.size}</p>
              <p className="text-xs text-subtext-dark">
                Valid for {bundle.validity} · {formatCurrency(bundle.price)}
              </p>
            </div>
            <button
              onClick={() => handleSelect(bundle)}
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
