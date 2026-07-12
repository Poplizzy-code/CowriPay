import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import AmountKeypad from "../components/AmountKeypad.jsx";
import PurchaseFlow from "../components/PurchaseFlow.jsx";
import { formatCurrency, formatShortDate } from "../utils/format.js";
import { appendDigit, appendDecimal, backspace, formatAmountDisplay, parseAmount } from "../utils/amountInput.js";
import { getInvestmentPlan, calculateProjection } from "../utils/investmentPlans.js";

export default function InvestNow() {
  const { planId } = useParams();
  const { currentUser, createInvestment } = useApp();
  const navigate = useNavigate();

  const [rawAmount, setRawAmount] = useState("0");
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  const plan = getInvestmentPlan(planId);

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
    else if (!plan) navigate("/save-invest", { replace: true });
  }, [currentUser, plan, navigate]);

  if (!currentUser || !plan) return null;

  const amount = parseAmount(rawAmount);
  const { interest, total } = calculateProjection(amount || plan.minAmount, plan);

  const maturityDate = new Date();
  maturityDate.setMonth(maturityDate.getMonth() + plan.months);

  const updateAmount = (updater) => {
    setError("");
    setRawAmount((prev) => updater(prev));
  };

  const handleContinue = () => {
    if (amount < plan.minAmount) {
      setError(`Minimum investment is ${formatCurrency(plan.minAmount)}`);
      return;
    }
    if (amount > currentUser.balance) {
      setError("Insufficient balance");
      return;
    }
    setError("");
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    const result = createInvestment({ userId: currentUser.id, planId, amount });
    return { transaction: result.transaction, newBalance: result.newBalance };
  };

  if (showConfirm) {
    return (
      <PurchaseFlow
        title={plan.label}
        onBack={() => setShowConfirm(false)}
        summary={[
          { label: "Plan", value: plan.label },
          { label: "Rate", value: `${plan.rate}% p.a.` },
          { label: "Amount", value: formatCurrency(amount) },
          { label: "Projected Return", value: formatCurrency(total) },
          { label: "Maturity Date", value: formatShortDate(maturityDate) },
        ]}
        amount={amount}
        pinSubtitle={`Confirm ${formatCurrency(amount)} investment`}
        expectedPin={currentUser.pin}
        onConfirm={handleConfirm}
        successMessage={(amt) => `${formatCurrency(amt)} Invested in ${plan.label}`}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title={plan.label} />

      <div className="px-5 pt-4">
        <div className="glass-card px-4 py-3 flex justify-between items-center">
          <span className="text-sm text-subtext-dark">Available Balance</span>
          <span className="font-semibold text-white">{formatCurrency(currentUser.balance)}</span>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-5 px-5">
        <p className="text-4xl font-extrabold text-white">₦{formatAmountDisplay(rawAmount)}</p>
        {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
      </div>

      <div className="px-5">
        <div className="bg-emerald/10 border border-emerald/20 rounded-xl px-4 py-3 text-center">
          <p className="text-sm text-emerald font-medium">
            At maturity you will receive {formatCurrency(total)} (principal + {formatCurrency(interest)}{" "}
            interest)
          </p>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-end gap-4 px-5 pb-6 pt-4">
        <AmountKeypad
          onDigit={(d) => updateAmount((prev) => appendDigit(prev, d))}
          onDecimal={() => updateAmount((prev) => appendDecimal(prev))}
          onDelete={() => updateAmount((prev) => backspace(prev))}
        />

        <button onClick={handleContinue} disabled={amount <= 0} className="w-full btn-primary disabled:opacity-40">
          Invest Now
        </button>
      </div>
    </div>
  );
}
