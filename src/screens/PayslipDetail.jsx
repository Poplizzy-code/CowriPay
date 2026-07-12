import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import { formatCurrency, formatShortDate } from "../utils/format.js";
import { generatePayslipPdf } from "../utils/generatePayslip.js";

export default function PayslipDetail() {
  const { currentUser, payrollRuns } = useApp();
  const { payrollRunId } = useParams();
  const navigate = useNavigate();

  const run = payrollRuns.find((r) => r.id === payrollRunId);
  const entry = run?.entries.find((e) => e.userId === currentUser?.id);

  useEffect(() => {
    if (currentUser && (!run || !entry)) {
      navigate("/profile/payslips", { replace: true });
    }
  }, [currentUser, run, entry, navigate]);

  if (!currentUser || !run || !entry) return null;

  const deductionRows = Object.entries(entry.deductions || {}).filter(([, v]) => Number(v) > 0);

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Payslip" />

      <div className="flex-1 overflow-y-auto px-4 pb-8 no-scrollbar">
        <div className="relative rounded-2xl overflow-hidden" style={{ background: "#F4F6FA" }}>
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
            style={{ transform: "rotate(-18deg)" }}
          >
            <span className="text-4xl font-black" style={{ color: "rgba(220,38,38,0.18)", letterSpacing: 2 }}>
              DEMO PAYSLIP
            </span>
          </div>

          <div className="p-5" style={{ background: "#0D2B55" }}>
            <p className="text-white font-bold text-lg text-center">CowriPay Payroll</p>
            <div className="flex items-center justify-center gap-2 mt-2">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-sm">🏢</div>
              <p className="text-white/80 text-sm">{run.businessName}</p>
            </div>
          </div>

          <div className="p-5 flex flex-col gap-3 relative z-0">
            <div className="text-center">
              <p className="font-bold text-navy">{entry.name}</p>
              <p className="text-xs text-ink/50">{entry.role || "Staff"}</p>
              <p className="text-xs text-ink/50 mt-1">Period: {formatShortDate(run.date)}</p>
            </div>

            <div className="border-t border-navy/10 pt-3 flex flex-col gap-2">
              <PayRow label="Gross Salary" value={formatCurrency(entry.gross)} />
              {deductionRows.map(([key, value]) => (
                <PayRow
                  key={key}
                  label={`Deduction — ${key.charAt(0).toUpperCase()}${key.slice(1)}`}
                  value={`-${formatCurrency(value)}`}
                  muted
                />
              ))}
            </div>

            <div className="border-t border-navy/10 pt-3 flex justify-between items-center">
              <span className="font-bold text-navy">Net Pay</span>
              <span className="font-bold text-emerald text-lg">{formatCurrency(entry.net)}</span>
            </div>
          </div>
        </div>

        <button onClick={() => generatePayslipPdf(run, entry)} className="w-full btn-primary mt-5">
          Download PDF
        </button>
      </div>
    </div>
  );
}

function PayRow({ label, value, muted }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-ink/50">{label}</span>
      <span className={`font-medium ${muted ? "text-red-500" : "text-navy"}`}>{value}</span>
    </div>
  );
}
