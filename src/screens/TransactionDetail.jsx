import { useParams } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import CowrieLogo from "../components/CowrieLogo.jsx";
import { formatCurrency, formatFullDateTime } from "../utils/format.js";
import { getTransactionMeta, getTransactionTypeBadge } from "../utils/transactionMeta.js";
import { getTransactionParties } from "../utils/transactionParties.js";
import { generateReceiptPdf } from "../utils/generateReceipt.js";

export default function TransactionDetail() {
  const { id } = useParams();
  const { transactions, currentUser } = useApp();
  const { showToast } = useToast();
  const tx = transactions.find((t) => t.id === id);

  if (!tx) {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Transaction" />
        <div className="flex-1 flex items-center justify-center text-sm text-subtext-dark">
          Transaction not found.
        </div>
      </div>
    );
  }

  const isCredit = tx.type === "credit";
  const isSuccessful = tx.status === "successful";
  const meta = getTransactionMeta(tx.category);
  const badge = getTransactionTypeBadge(tx);
  const { from, to } = getTransactionParties(tx, currentUser);

  const handleDownloadReceipt = () => {
    generateReceiptPdf(tx, currentUser);
    showToast("Receipt downloaded", "info");
  };

  const handleShareReceipt = async () => {
    const text = [
      "CowriPay Transaction Receipt",
      `Reference: ${tx.id}`,
      `Date: ${formatFullDateTime(tx.date)}`,
      `Amount: ${isCredit ? "+" : "-"}${formatCurrency(tx.amount)}`,
      `Type: ${badge}`,
      `Description: ${tx.description}`,
      `Category: ${meta.label}`,
      `From: ${from.name} · ${from.account}`,
      `To: ${to.name} · ${to.account}`,
      `Fee: ${formatCurrency(tx.fee || 0)}`,
      `Status: ${isSuccessful ? "Successful" : tx.status}`,
      "",
      "CowriPay — Your money. Your wealth. Your Nigeria.",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      showToast("Receipt copied to clipboard", "success");
    } catch {
      showToast("Couldn't copy receipt", "error");
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Transaction Details" />

      <div className="flex flex-col items-center gap-3 pt-2 pb-6 px-6">
        <CowrieLogo size={36} />

        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center animate-pop-in ${
            isSuccessful ? "animate-success-bounce" : ""
          }`}
          style={{ background: isSuccessful ? "#10B981" : "#EF4444" }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
            {isSuccessful ? (
              <path d="M5 13L10 18L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M6 6L18 18M18 6L6 18" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            )}
          </svg>
        </div>

        <p className="text-sm font-semibold" style={{ color: isSuccessful ? "#10B981" : "#EF4444" }}>
          {isSuccessful ? "Successful" : "Failed"}
        </p>

        <p className={`text-3xl font-extrabold ${isCredit ? "text-emerald" : "text-white"}`}>
          {isCredit ? "+" : "-"}
          {formatCurrency(tx.amount)}
        </p>

        <span
          className="text-xs font-semibold px-3 py-1 rounded-full"
          style={{ color: meta.color, background: meta.bg }}
        >
          {badge}
        </span>
      </div>

      <div className="mx-4 glass-card p-4 flex flex-col gap-3">
        <Row label="Transaction Reference" value={tx.id} mono />
        <Row label="Date & Time" value={formatFullDateTime(tx.date)} />
        <Row label="Description" value={tx.description} />
        <Row
          label="Category"
          value={
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: meta.color }} />
              {tx.budgetCategory || meta.label}
            </span>
          }
        />
        <Row label="From" value={`${from.name} · ${from.account}`} />
        <Row label="To" value={`${to.name} · ${to.account}`} />
        {tx.balanceBefore !== undefined && <Row label="Balance Before" value={formatCurrency(tx.balanceBefore)} />}
        {tx.balanceAfter !== undefined && <Row label="Balance After" value={formatCurrency(tx.balanceAfter)} />}
        <Row label="Fee" value={formatCurrency(tx.fee || 0)} />
        <Row
          label="Status"
          value={
            <span style={{ color: isSuccessful ? "#10B981" : "#EF4444" }}>
              {isSuccessful ? "✓ Successful" : "✕ Failed"}
            </span>
          }
        />
      </div>

      <div className="px-4 pt-4 flex flex-col gap-3">
        <button onClick={handleDownloadReceipt} className="btn-primary font-semibold py-3.5 flex items-center justify-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M12 4V16M12 16L7 11M12 16L17 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 18V19C4 19.55 4.45 20 5 20H19C19.55 20 20 19.55 20 19V18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Download Receipt
        </button>
        <button onClick={handleShareReceipt} className="btn-secondary font-semibold py-3.5 flex items-center justify-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="18" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.7" />
            <circle cx="6" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.7" />
            <circle cx="18" cy="19" r="2.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="M8.2 10.6L15.8 6.4M8.2 13.4L15.8 17.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          Share Receipt
        </button>
      </div>

      <button
        onClick={() => showToast("Feature available at full launch", "info")}
        className="text-xs text-white/35 py-6 text-center"
      >
        Report Issue
      </button>
    </div>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex justify-between items-start gap-3 text-sm">
      <span className="text-subtext-dark shrink-0">{label}</span>
      <span className={`font-medium text-white text-right ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}
