import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import { getBusinessType } from "../utils/businessTypes.js";

const TIERS = [
  {
    key: "starter",
    name: "Starter",
    price: "Free",
    features: ["Up to 10 staff", "Standard payroll processing", "Basic transaction history"],
    idealFor: "Small businesses, sole proprietors",
  },
  {
    key: "growth",
    name: "Growth",
    price: "₦10,000/month",
    features: [
      "11–100 staff",
      "Priority payroll processing",
      "Advanced analytics",
      "Staff financial health visibility",
      "Dedicated support chat",
    ],
  },
  {
    key: "enterprise",
    name: "Enterprise",
    price: "Custom pricing",
    features: [
      "100+ staff",
      "Instant payroll settlement",
      "API access for HR system integration",
      "Custom reporting",
      "Dedicated account manager",
    ],
  },
];

export default function BusinessSettings() {
  const { currentUser, businessAccounts } = useApp();
  const { showToast } = useToast();

  const business = businessAccounts.find((b) => b.ownerUserId === currentUser?.id);

  if (!currentUser || !business) return null;

  const type = getBusinessType(business.businessType);

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Business Settings" />

      <div className="flex-1 overflow-y-auto px-4 pb-8 flex flex-col gap-4 no-scrollbar">
        <div className="glass-card p-4 flex flex-col gap-1.5">
          <p className="font-semibold text-white">{business.businessName}</p>
          <p className="text-xs text-subtext-dark">{type.label}</p>
          <p className="text-xs text-subtext-dark">CAC: {business.cacNumber || "—"}</p>
          <p className="text-xs text-subtext-dark">{business.address}, {business.city}, {business.state}</p>
          <p className="text-xs text-subtext-dark">{business.accountNumber} · CowriPay Business</p>
        </div>

        <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>Pricing Plans</p>

        <div className="flex flex-col gap-3">
          {TIERS.map((tier) => {
            const isCurrent = business.tier === tier.key;
            return (
              <div
                key={tier.key}
                className="glass-card p-4 flex flex-col gap-2"
                style={isCurrent ? { border: "1px solid rgba(201,146,43,0.6)" } : undefined}
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-white">{tier.name.toUpperCase()}</p>
                  {isCurrent && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gold/20 text-gold">
                      Current Plan
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-emerald">{tier.price}</p>
                <ul className="flex flex-col gap-1">
                  {tier.features.map((f) => (
                    <li key={f} className="text-xs text-body-dark flex items-start gap-1.5">
                      <span className="text-emerald">✓</span> {f}
                    </li>
                  ))}
                </ul>
                {tier.idealFor && <p className="text-[11px] text-white/35 mt-1">Ideal for: {tier.idealFor}</p>}
                {tier.key === "enterprise" && (
                  <button
                    onClick={() => showToast("Contact us: business@cowripay.com", "info")}
                    className="btn-secondary text-xs py-2.5 mt-1"
                  >
                    Contact us
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-xs text-white/35 text-center px-2">
          Coming at full launch — currently all features available free in demo.
        </p>
      </div>
    </div>
  );
}
