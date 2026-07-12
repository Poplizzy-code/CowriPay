import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import AmountKeypad from "../components/AmountKeypad.jsx";
import PinEntry from "../components/PinEntry.jsx";
import { formatCurrency } from "../utils/format.js";
import { appendDigit, appendDecimal, backspace, formatAmountDisplay, parseAmount } from "../utils/amountInput.js";
import { suggestCategory, BUDGET_POCKET_LIST } from "../utils/budgetCategorizer.js";

export default function BusinessTransfer() {
  const {
    currentUser,
    businessAccounts,
    allUsers,
    updateBalance,
    addTransaction,
    updateBusinessBalance,
    addBusinessTransaction,
  } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const business = businessAccounts.find((b) => b.ownerUserId === currentUser?.id);

  const [stage, setStage] = useState("form");
  const [accountNumberInput, setAccountNumberInput] = useState("");
  const [rawAmount, setRawAmount] = useState("0");
  const [note, setNote] = useState("");
  const [suggestion, setSuggestion] = useState(null);
  const [pocketKey, setPocketKey] = useState(null);
  const [amountError, setAmountError] = useState("");
  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [successData, setSuccessData] = useState(null);

  const amount = parseAmount(rawAmount);
  const recipientUser = allUsers.find((u) => u.accountNumber === accountNumberInput);
  const recipientBusiness = businessAccounts.find(
    (b) => b.accountNumber === accountNumberInput && b.id !== business?.id
  );
  const recipient = recipientUser || recipientBusiness;
  const recipientName = recipientUser?.fullName || recipientBusiness?.businessName;

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser || !business) return null;

  const handleNoteChange = (value) => {
    setNote(value);
    const s = suggestCategory(value);
    setSuggestion(s);
    setPocketKey(s?.pocketKey || null);
  };

  const handleContinue = () => {
    if (accountNumberInput.length !== 10 || !recipient) {
      setAmountError("Enter a valid CowriPay account number.");
      return;
    }
    if (amount <= 0) {
      setAmountError("Enter an amount.");
      return;
    }
    if (amount > business.balance) {
      setAmountError("Insufficient business wallet balance.");
      return;
    }
    if (note.trim().length < 3) {
      setAmountError("Tell us what this transfer is for (min 3 characters).");
      return;
    }
    setAmountError("");
    setStage("pin");
  };

  const handlePinComplete = (pin) => {
    if (pin !== currentUser.pin) {
      setPinError("Incorrect PIN");
      setAttempt((a) => a + 1);
      return;
    }

    const balanceBefore = business.balance;
    const balanceAfter = balanceBefore - amount;
    updateBusinessBalance(business.id, balanceAfter);
    const debit = addBusinessTransaction({
      userId: business.id,
      type: "debit",
      category: "business_transfer",
      description: `Transfer to ${recipientName}`,
      amount,
      note,
      pocketKey,
      budgetCategory:
        pocketKey === suggestion?.pocketKey
          ? suggestion.label
          : BUDGET_POCKET_LIST.find((p) => p.key === pocketKey)?.label ?? null,
      balanceBefore,
      balanceAfter,
      counterpartyAccountNumber: recipient.accountNumber,
      counterpartyName: recipientName,
    });

    if (recipientUser) {
      updateBalance(recipientUser.id, recipientUser.balance + amount);
      addTransaction({
        userId: recipientUser.id,
        type: "credit",
        category: "transfer_in",
        description: `Transfer from ${business.businessName}`,
        amount,
        note,
        balanceBefore: recipientUser.balance,
        balanceAfter: recipientUser.balance + amount,
        counterpartyAccountNumber: business.accountNumber,
        counterpartyName: business.businessName,
      });
    } else if (recipientBusiness) {
      updateBusinessBalance(recipientBusiness.id, recipientBusiness.balance + amount);
      addBusinessTransaction({
        userId: recipientBusiness.id,
        type: "credit",
        category: "transfer_in",
        description: `Transfer from ${business.businessName}`,
        amount,
        note,
        balanceBefore: recipientBusiness.balance,
        balanceAfter: recipientBusiness.balance + amount,
        counterpartyAccountNumber: business.accountNumber,
        counterpartyName: business.businessName,
      });
    }

    setSuccessData({ amount, recipientName, reference: debit.id });
    setStage("success");
    showToast("Transfer successful");
  };

  if (stage === "success" && successData) {
    return (
      <div className="flex-1 flex flex-col px-6 animate-screen-in">
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald flex items-center justify-center animate-pop-in animate-success-pulse">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M5 13L10 18L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="font-bold text-lg text-white mt-2">
            {formatCurrency(successData.amount)} sent to {successData.recipientName}
          </p>
          <p className="text-xs text-white/35 mt-1">Ref: {successData.reference}</p>
        </div>
        <button onClick={() => navigate("/business-dashboard", { replace: true })} className="w-full btn-primary mb-8">
          Back to Business Dashboard
        </button>
      </div>
    );
  }

  if (stage === "pin") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Business Transfer" onBack={() => setStage("form")} />
        <PinEntry
          resetKey={attempt}
          title="Enter PIN to confirm"
          subtitle={`Send ${formatCurrency(amount)} to ${recipientName}`}
          error={pinError}
          onComplete={handlePinComplete}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Business Transfer" />

      <div className="px-5 pt-4">
        <div className="glass-card px-4 py-3 flex justify-between items-center">
          <span className="text-sm text-subtext-dark">Business Wallet</span>
          <span className="font-semibold text-white">{formatCurrency(business.balance)}</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col p-5 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Recipient CowriPay account number</span>
          <input
            inputMode="numeric"
            value={accountNumberInput}
            onChange={(e) => setAccountNumberInput(e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="10-digit account number"
            className="input-glass text-sm"
          />
        </label>

        {accountNumberInput.length === 10 && recipient && (
          <div className="glass-card p-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold to-[#E8B84B] text-navy flex items-center justify-center font-semibold shrink-0">
              {recipientName.charAt(0).toUpperCase()}
            </div>
            <p className="font-semibold text-white text-sm truncate">{recipientName}</p>
          </div>
        )}

        <div className="flex flex-col items-center justify-center py-4">
          <p className="text-3xl font-extrabold text-white">₦{formatAmountDisplay(rawAmount)}</p>
          {amountError && <p className="text-sm text-red-400 mt-2 text-center">{amountError}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">What is this transfer for?</span>
          <input
            value={note}
            onChange={(e) => handleNoteChange(e.target.value)}
            placeholder="e.g. Vendor payment, Supplies"
            className="w-full input-glass text-sm"
          />
        </div>

        {suggestion && (
          <div className="flex flex-col gap-2">
            <span className="text-xs text-white/40">Category</span>
            <div className="flex flex-wrap gap-2">
              {BUDGET_POCKET_LIST.map((pocket) => (
                <button
                  key={pocket.key}
                  onClick={() => setPocketKey(pocket.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                    pocketKey === pocket.key
                      ? "bg-gold/15 border-gold text-white"
                      : "bg-white/5 border-white/15 text-body-dark"
                  }`}
                >
                  {pocket.emoji} {pocket.key === suggestion.pocketKey ? suggestion.label : pocket.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col justify-end gap-4">
          <AmountKeypad
            onDigit={(d) => setRawAmount((prev) => appendDigit(prev, d))}
            onDecimal={() => setRawAmount((prev) => appendDecimal(prev))}
            onDelete={() => setRawAmount((prev) => backspace(prev))}
          />
          <button onClick={handleContinue} className="w-full btn-primary">
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
