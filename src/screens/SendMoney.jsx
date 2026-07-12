import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import AmountKeypad from "../components/AmountKeypad.jsx";
import PinEntry from "../components/PinEntry.jsx";
import BudgetDetailGate from "../components/BudgetDetailGate.jsx";
import { formatCurrency } from "../utils/format.js";
import { appendDigit, appendDecimal, backspace, formatAmountDisplay, parseAmount } from "../utils/amountInput.js";

export default function SendMoney() {
  const { currentUser, allUsers, transferFunds } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [stage, setStage] = useState("find");

  const [accountNumberInput, setAccountNumberInput] = useState("");
  const [recipient, setRecipient] = useState(null);
  const [lookupError, setLookupError] = useState("");

  const [rawAmount, setRawAmount] = useState("0");
  const [amountError, setAmountError] = useState("");
  const [budgetMeta, setBudgetMeta] = useState(null);

  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [successData, setSuccessData] = useState(null);

  const amount = parseAmount(rawAmount);

  useEffect(() => {
    const { prefillAccountNumber, prefillAmount } = location.state || {};
    if (prefillAccountNumber) setAccountNumberInput(prefillAccountNumber);
    if (prefillAmount) setRawAmount(String(prefillAmount));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (accountNumberInput.length !== 10) {
      setRecipient(null);
      setLookupError("");
      return;
    }
    const found = allUsers.find((u) => u.accountNumber === accountNumberInput);
    if (!found) {
      setRecipient(null);
      setLookupError("Account not found. Check the number and try again.");
    } else if (found.id === currentUser.id) {
      setRecipient(null);
      setLookupError("You cannot send money to yourself.");
    } else {
      setRecipient(found);
      setLookupError("");
    }
  }, [accountNumberInput, allUsers, currentUser.id]);

  const handleBack = () => {
    if (stage === "amount") setStage("find");
    else if (stage === "detail") setStage("amount");
    else if (stage === "confirm") setStage("detail");
    else if (stage === "pin") {
      setPinError("");
      setStage("confirm");
    } else {
      navigate(-1);
    }
  };

  const handleAmountContinue = () => {
    if (amount <= 0) {
      setAmountError("Enter an amount");
      return;
    }
    if (amount > currentUser.balance) {
      setAmountError("You cannot send more than your available balance.");
      return;
    }
    setAmountError("");
    setStage("detail");
  };

  const handlePinComplete = (pin) => {
    if (pin !== currentUser.pin) {
      setPinError("Incorrect PIN");
      setAttempt((a) => a + 1);
      return;
    }

    const result = transferFunds({
      senderId: currentUser.id,
      recipientAccountNumber: recipient.accountNumber,
      amount,
      note: budgetMeta.note,
      pocketKey: budgetMeta.pocketKey,
      budgetCategory: budgetMeta.budgetCategory,
    });

    if (!result.success) {
      setPinError(result.error);
      setAttempt((a) => a + 1);
      return;
    }

    setSuccessData({
      amount,
      recipientName: recipient.fullName,
      reference: result.transaction.id,
    });
    setStage("success");
    showToast("Transfer successful");
  };

  const handleShareReceipt = async () => {
    const text = `You sent ${formatCurrency(successData.amount)} to ${successData.recipientName} via CowriPay. Ref: ${successData.reference}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // user cancelled share sheet — no action needed
      }
    } else {
      await navigator.clipboard.writeText(text);
      showToast("Receipt copied to clipboard!");
    }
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
        <div className="flex flex-col gap-3 mb-8">
          <button onClick={handleShareReceipt} className="btn-secondary font-semibold py-3.5">
            Share Receipt
          </button>
          <button onClick={() => navigate("/dashboard", { replace: true })} className="w-full btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (stage === "pin") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Send Money" onBack={handleBack} />
        <PinEntry
          resetKey={attempt}
          title="Enter PIN to confirm"
          subtitle={`Send ${formatCurrency(amount)} to ${recipient.fullName}`}
          error={pinError}
          onComplete={handlePinComplete}
        />
      </div>
    );
  }

  if (stage === "confirm") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Send Money" onBack={handleBack} step={4} totalSteps={4} />
        <div className="flex-1 flex flex-col p-5 gap-4">
          <div className="glass-card p-4 flex flex-col gap-3">
            <Row label="To" value={`${recipient.fullName} · ${recipient.accountNumber}`} />
            <Row label="Amount" value={formatCurrency(amount)} />
            <Row label="Note" value={budgetMeta.note} />
            <Row label="Category" value={budgetMeta.budgetCategory || "—"} />
            <Row label="Fee" value="₦0.00" />
          </div>

          <div className="flex-1" />

          <button onClick={() => setStage("pin")} className="w-full btn-primary">
            Confirm &amp; Send
          </button>
        </div>
      </div>
    );
  }

  if (stage === "detail") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Send Money" onBack={handleBack} step={3} totalSteps={4} />
        <BudgetDetailGate
          amount={amount}
          onCancel={() => setStage("amount")}
          onAllowed={(meta) => {
            setBudgetMeta(meta);
            setStage("confirm");
          }}
        />
      </div>
    );
  }

  if (stage === "amount") {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Send Money" onBack={handleBack} step={2} totalSteps={4} />

        <div className="px-5 pt-4">
          <div className="glass-card px-4 py-3 flex justify-between items-center">
            <span className="text-sm text-subtext-dark">Available</span>
            <span className="font-semibold text-white">{formatCurrency(currentUser.balance)}</span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-5 px-5">
          <p className="text-4xl font-extrabold text-white">₦{formatAmountDisplay(rawAmount)}</p>
          {amountError && <p className="text-sm text-red-400 mt-2">{amountError}</p>}
        </div>

        <div className="flex-1 flex flex-col justify-end gap-4 px-5 pb-6 pt-4">
          <AmountKeypad
            onDigit={(d) => {
              setAmountError("");
              setRawAmount((prev) => appendDigit(prev, d));
            }}
            onDecimal={() => {
              setAmountError("");
              setRawAmount((prev) => appendDecimal(prev));
            }}
            onDelete={() => {
              setAmountError("");
              setRawAmount((prev) => backspace(prev));
            }}
          />

          <button onClick={handleAmountContinue} disabled={amount <= 0} className="w-full btn-primary disabled:opacity-40">
            Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Send Money" step={1} totalSteps={4} />

      <div className="flex gap-2 px-5 pt-4">
        <button className="flex-1 py-2 rounded-full bg-gradient-to-br from-gold to-[#E8B84B] text-navy text-sm font-semibold">
          CowriPay User
        </button>
        <button
          onClick={() => showToast("Other banks transfer is coming at full launch.")}
          className="flex-1 py-2 rounded-full bg-white/5 border border-white/10 text-white/35 text-sm font-semibold"
        >
          Other Banks
        </button>
      </div>

      <div className="flex-1 flex flex-col p-5 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Enter CowriPay account number</span>
          <input
            inputMode="numeric"
            value={accountNumberInput}
            onChange={(e) => setAccountNumberInput(e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="10-digit account number"
            className={`input-glass text-sm ${lookupError ? "border-red-400" : ""}`}
          />
          {lookupError && <span className="text-xs text-red-400">{lookupError}</span>}
        </label>

        {recipient && (
          <div className="glass-card p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-gold to-[#E8B84B] text-navy flex items-center justify-center font-semibold shrink-0">
              {recipient.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white truncate">{recipient.fullName}</p>
              <p className="text-xs text-subtext-dark">{recipient.accountNumber}</p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-emerald/15 text-emerald shrink-0">
              CowriPay Verified
            </span>
          </div>
        )}

        <div className="flex-1" />

        {recipient && (
          <button onClick={() => setStage("amount")} className="w-full btn-primary">
            Continue
          </button>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-sm gap-3">
      <span className="text-subtext-dark shrink-0">{label}</span>
      <span className="font-medium text-white text-right">{value}</span>
    </div>
  );
}
