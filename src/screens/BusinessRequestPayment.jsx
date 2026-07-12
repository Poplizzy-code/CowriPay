import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import { formatCurrency } from "../utils/format.js";
import { generateTransactionId } from "../utils/generators.js";

export default function BusinessRequestPayment() {
  const { currentUser, businessAccounts } = useApp();
  const { showToast } = useToast();
  const business = businessAccounts.find((b) => b.ownerUserId === currentUser?.id);

  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [request, setRequest] = useState(null);

  if (!currentUser || !business) return null;

  const handleGenerate = () => {
    if (!amount || Number(amount) <= 0) {
      showToast("Enter a valid amount", "error");
      return;
    }
    setRequest({
      reference: generateTransactionId(),
      amount: Number(amount),
      note: note.trim(),
    });
  };

  const handleShare = async () => {
    const text = `Payment request from ${business.businessName} (CowriPay): ${formatCurrency(request.amount)}${
      request.note ? ` — ${request.note}` : ""
    }. Pay to account ${business.accountNumber} (CowriPay Business). Ref: ${request.reference}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // user cancelled share sheet
      }
    } else {
      await navigator.clipboard.writeText(text);
      showToast("Payment request copied to clipboard!");
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Request Payment" />

      <div className="flex-1 flex flex-col p-5 gap-4">
        {!request ? (
          <>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-subtext-dark">Amount (₦)</span>
              <input
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 50000"
                className="input-glass text-lg font-semibold"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-subtext-dark">What's this for? (optional)</span>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Invoice #204"
                className="input-glass text-sm"
              />
            </label>
            <div className="flex-1" />
            <button onClick={handleGenerate} className="w-full btn-primary">
              Generate Payment Request
            </button>
          </>
        ) : (
          <>
            <div className="glass-card p-5 flex flex-col items-center gap-2 text-center">
              <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>Payment Request</p>
              <p className="text-display">{formatCurrency(request.amount)}</p>
              {request.note && <p className="text-sm text-subtext-dark">{request.note}</p>}
              <p className="text-xs text-white/35 mt-2">To: {business.businessName}</p>
              <p className="text-xs text-white/35">{business.accountNumber} · CowriPay Business</p>
              <p className="text-xs text-white/35">Ref: {request.reference}</p>
            </div>
            <div className="flex-1" />
            <div className="flex flex-col gap-3">
              <button onClick={handleShare} className="w-full btn-primary">
                Share Request
              </button>
              <button onClick={() => setRequest(null)} className="w-full btn-secondary py-3.5">
                New Request
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
