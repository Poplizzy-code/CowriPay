import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import { formatCurrency, formatShortDate } from "../utils/format.js";

export default function Payslips() {
  const { currentUser, payrollRuns } = useApp();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const myPayslips = payrollRuns
    .filter((run) => run.entries.some((e) => e.userId === currentUser.id))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Payslips" subtitle="Salary payments received via CowriPay" />

      <div className="flex-1 overflow-y-auto px-4 pb-8 flex flex-col gap-3 no-scrollbar">
        {myPayslips.length === 0 && (
          <p className="text-sm text-subtext-dark text-center pt-10">No payslips yet.</p>
        )}
        {myPayslips.map((run) => {
          const entry = run.entries.find((e) => e.userId === currentUser.id);
          return (
            <button
              key={run.id}
              onClick={() => navigate(`/profile/payslips/${run.id}`)}
              className="glass-card p-4 flex items-center justify-between text-left"
            >
              <div>
                <p className="font-semibold text-white text-sm">{run.businessName}</p>
                <p className="text-xs text-subtext-dark">{formatShortDate(run.date)}</p>
              </div>
              <p className="text-sm font-bold text-emerald">{formatCurrency(entry.net)}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
