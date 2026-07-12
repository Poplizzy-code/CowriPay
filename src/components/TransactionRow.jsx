import { useNavigate } from "react-router-dom";
import TransactionIcon from "./TransactionIcon.jsx";
import { formatCurrency, formatTime } from "../utils/format.js";

const STATUS_STYLE = {
  successful: { label: "Successful", color: "#10B981", bg: "rgba(16,185,129,0.15)" },
  pending: { label: "Pending", color: "#C9922B", bg: "rgba(201,146,43,0.15)" },
  failed: { label: "Failed", color: "#EF4444", bg: "rgba(239,68,68,0.15)" },
};

export default function TransactionRow({ tx }) {
  const navigate = useNavigate();
  const isCredit = tx.type === "credit";
  const status = STATUS_STYLE[tx.status] || STATUS_STYLE.successful;

  return (
    <button
      onClick={() => navigate(`/transactions/${tx.id}`)}
      className="w-full flex items-center gap-3 py-3 border-b border-white/10 last:border-b-0 text-left"
    >
      <TransactionIcon category={tx.category} />
      <div className="flex-1 min-w-0">
        <p className="text-[14px] font-bold text-white truncate">{tx.description}</p>
        {tx.note && <p className="text-[12px] text-subtext-dark truncate">{tx.note}</p>}
        <p className="text-[11px] text-subtext-dark">{formatTime(tx.date)}</p>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <p className={`text-sm font-semibold ${isCredit ? "text-emerald" : "text-red-400"}`}>
          {isCredit ? "+" : "-"}
          {formatCurrency(tx.amount)}
        </p>
        <span
          className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
          style={{ color: status.color, background: status.bg }}
        >
          {status.label}
        </span>
      </div>
    </button>
  );
}
