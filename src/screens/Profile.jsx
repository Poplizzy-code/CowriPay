import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import ScreenHeader from "../components/ScreenHeader.jsx";
import HealthScoreRing from "../components/HealthScoreRing.jsx";
import { formatShortDate, formatCurrency } from "../utils/format.js";
import { calculateHealthScore, getHealthScoreTier, getHealthScoreComment } from "../utils/healthScore.js";
import { isBudgetActive } from "../utils/budgetEngine.js";
import { getCreditScoreTier } from "../utils/ajoEngine.js";

const DEFAULT_PREFS = { transactionAlerts: true, aiInsights: true, promotions: false };

export default function Profile() {
  const { currentUser, logout, transactions, savingsGoals, investments, setAiName, setSpendingCap, setPrivacySetting } =
    useApp();
  const { showToast } = useToast();
  const { darkMode, setDarkMode } = useTheme();
  const navigate = useNavigate();

  const [allPrefs, setAllPrefs] = useLocalStorage("cowripay_notification_prefs", {});
  const [showTerms, setShowTerms] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [aiNameDraft, setAiNameDraft] = useState(currentUser?.aiName || "AI Coach");
  const [capAmount, setCapAmount] = useState(currentUser?.spendingCap?.amount ? String(currentUser.spendingCap.amount) : "");

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const prefs = allPrefs[currentUser.id] || DEFAULT_PREFS;
  const aiName = currentUser.aiName || "AI Coach";
  const health = calculateHealthScore(currentUser, transactions, savingsGoals, investments);
  const tier = getHealthScoreTier(health.total);
  const ajoTier = getCreditScoreTier(currentUser.ajoCreditScore ?? 100);

  const handleSaveAiName = () => {
    const name = aiNameDraft.trim() || "AI Coach";
    setAiName(currentUser.id, name);
    showToast(`Your AI coach is now called ${name}.`);
  };

  const handleToggleCap = (enabled) => {
    const amount = Number(capAmount) || currentUser.spendingCap?.amount || 0;
    setSpendingCap(currentUser.id, { enabled, amount });
  };

  const handleSaveCapAmount = () => {
    const amount = Number(capAmount);
    if (!amount || amount <= 0) {
      showToast("Enter a valid amount", "error");
      return;
    }
    setSpendingCap(currentUser.id, { enabled: true, amount });
    showToast("Monthly spending cap saved.");
  };
  const setPref = (key, value) => {
    setAllPrefs((prev) => ({
      ...prev,
      [currentUser.id]: { ...(prev[currentUser.id] || DEFAULT_PREFS), [key]: value },
    }));
  };

  const nameParts = currentUser.fullName.trim().split(/\s+/);
  const initials =
    nameParts.length > 1
      ? `${nameParts[0].charAt(0)}${nameParts[nameParts.length - 1].charAt(0)}`
      : nameParts[0].slice(0, 2);

  const handleCopyAccountNumber = async () => {
    await navigator.clipboard.writeText(currentUser.accountNumber);
    showToast("Copied to clipboard", "info");
  };

  const handleSignOut = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Profile" />

      <div className="flex flex-col items-center gap-2 pt-8 pb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-[#E8B84B] text-navy flex items-center justify-center text-xl font-bold">
          {initials.toUpperCase()}
        </div>
        <p className="font-semibold text-white text-lg">{currentUser.fullName}</p>
        <p className="text-sm text-subtext-dark">{currentUser.phone}</p>
        <p className="text-sm text-subtext-dark">{currentUser.email}</p>

        <button
          onClick={handleCopyAccountNumber}
          className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 mt-2"
        >
          <span className="text-sm font-medium text-white">{currentUser.accountNumber}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <rect x="9" y="9" width="12" height="12" rx="2" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.8" />
            <path d="M5 15V5C5 3.9 5.9 3 7 3H15" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <p className="text-xs text-white/35 mt-1">Member since {formatShortDate(currentUser.createdAt)}</p>

        {currentUser.privacySettings?.showEmployerVerification && currentUser.employerVerified?.verified && (
          <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-emerald/15 text-emerald mt-1">
            ✓ Employed at {currentUser.employerVerified.businessName}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="glass-card p-4 flex gap-3">
          <div className="w-9 h-9 rounded-full bg-gold/15 flex items-center justify-center text-gold shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="8.5" cy="11" r="1.8" stroke="currentColor" strokeWidth="1.5" />
              <path d="M6 15.5C6 14 7.2 13 8.5 13C9.8 13 11 14 11 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M13.5 10H18M13.5 13H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-white text-sm">Identity Verification — Pending</p>
            <p className="text-xs text-subtext-dark mt-1">
              BVN verification will be required at full launch to unlock higher transaction
              limits.
            </p>
          </div>
        </div>

        <div className="glass-card p-4 flex items-center gap-4">
          <HealthScoreRing score={health.total} size={56} />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white text-sm">Financial Health — {tier.label}</p>
            <p className="text-xs text-subtext-dark mt-1">{getHealthScoreComment(health.total, aiName)}</p>
          </div>
        </div>

        <Section title="AI Coach">
          <div className="flex flex-col gap-2 py-3">
            <span className="text-sm text-body-dark">Rename your AI Coach</span>
            <div className="flex gap-2">
              <input
                value={aiNameDraft}
                onChange={(e) => setAiNameDraft(e.target.value)}
                maxLength={20}
                className="input-glass text-sm flex-1"
              />
              <button onClick={handleSaveAiName} className="btn-primary text-xs px-4">
                Save
              </button>
            </div>
          </div>
          <SettingsRow
            label={isBudgetActive(currentUser) ? "Edit Budget" : "Set Up Budget"}
            onClick={() => navigate("/budget-setup")}
          />
        </Section>

        <Section title="Spending Controls">
          <div className="flex items-center justify-between py-3">
            <div>
              <span className="text-sm text-body-dark">Monthly spending cap</span>
              <p className="text-xs text-subtext-dark mt-0.5">
                {currentUser.spendingCap?.enabled && currentUser.spendingCap?.amount
                  ? `Active: ${formatCurrency(currentUser.spendingCap.amount)}/month`
                  : "Off"}
              </p>
            </div>
            <button
              onClick={() => handleToggleCap(!currentUser.spendingCap?.enabled)}
              className={`w-11 h-6 rounded-full relative transition-colors ${
                currentUser.spendingCap?.enabled ? "bg-emerald" : "bg-white/15"
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                  currentUser.spendingCap?.enabled ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
          <div className="flex gap-2 py-3">
            <input
              inputMode="numeric"
              value={capAmount}
              onChange={(e) => setCapAmount(e.target.value.replace(/\D/g, ""))}
              placeholder="₦ Monthly limit"
              className="input-glass text-sm flex-1"
            />
            <button onClick={handleSaveCapAmount} className="btn-primary text-xs px-4">
              Save
            </button>
          </div>
          <SettingsRow label="Set a Spending Lock" onClick={() => navigate("/settings/spending-lock")} />
        </Section>

        <Section title="Payroll">
          <SettingsRow label="Payslips" onClick={() => navigate("/profile/payslips")} />
        </Section>

        <Section title="Ajo Credit Score">
          <div className="flex items-center justify-between py-3">
            <div>
              <span className="text-sm text-body-dark">Your score (private — only you see this)</span>
              <p className="text-xs mt-0.5" style={{ color: ajoTier.color }}>{ajoTier.label}</p>
            </div>
            <span className="text-2xl font-bold" style={{ color: ajoTier.color }}>
              {currentUser.ajoCreditScore ?? 100}
            </span>
          </div>
          {currentUser.ajoBlacklisted && (
            <p className="text-xs text-red-400 pb-3">
              Flagged for an unresolved Ajo default — clear it from the group dashboard before joining new groups.
            </p>
          )}
        </Section>

        <Section title="Privacy">
          <ToggleRow
            label="Show employer verification"
            checked={Boolean(currentUser.privacySettings?.showEmployerVerification)}
            onChange={(v) => setPrivacySetting(currentUser.id, "showEmployerVerification", v)}
          />
        </Section>

        <Section title="Security">
          <SettingsRow label="Change PIN" onClick={() => navigate("/profile/change-pin")} />
        </Section>

        <Section title="Appearance">
          <ToggleRow label="Dark Mode" checked={darkMode} onChange={setDarkMode} />
        </Section>

        <Section title="Notifications">
          <ToggleRow
            label="Transaction Alerts"
            checked={prefs.transactionAlerts}
            onChange={(v) => setPref("transactionAlerts", v)}
          />
          <ToggleRow
            label="AI Insights"
            checked={prefs.aiInsights}
            onChange={(v) => setPref("aiInsights", v)}
          />
          <ToggleRow
            label="Promotions"
            checked={prefs.promotions}
            onChange={(v) => setPref("promotions", v)}
          />
        </Section>

        <Section title="About CowriPay">
          <div className="flex items-center justify-between py-3">
            <span className="text-sm text-body-dark">Version</span>
            <span className="text-sm font-medium text-subtext-dark">Demo v1.0 — Pending CBN Licensing</span>
          </div>
        </Section>

        <Section title="Legal">
          <SettingsRow label="Terms" onClick={() => setShowTerms(true)} />
        </Section>

        <button
          onClick={() => setShowSignOutConfirm(true)}
          className="w-full bg-white/5 border border-red-400/40 text-red-400 font-semibold rounded-xl py-3.5"
        >
          Sign Out
        </button>
      </div>

      {showTerms && (
        <Modal onClose={() => setShowTerms(false)}>
          <h2 className="font-semibold text-white text-lg mb-3">Terms of Use</h2>
          <p className="text-sm text-body-dark leading-relaxed">
            CowriPay is a demonstration application built for pitch and showcase purposes only.
            No real money, bank account, or payment processor is connected to this app — every
            balance, transaction, and transfer shown here is simulated entirely within your
            browser's local storage. Nothing here constitutes a real financial product, and
            CowriPay is not yet licensed by the Central Bank of Nigeria (CBN). Do not enter real
            banking credentials or sensitive personal information.
          </p>
          <button onClick={() => setShowTerms(false)} className="w-full btn-primary mt-5">
            Close
          </button>
        </Modal>
      )}

      {showSignOutConfirm && (
        <Modal onClose={() => setShowSignOutConfirm(false)}>
          <h2 className="font-semibold text-white text-lg mb-2">Sign Out</h2>
          <p className="text-sm text-subtext-dark mb-5">Are you sure you want to sign out of CowriPay?</p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowSignOutConfirm(false)}
              className="flex-1 btn-secondary font-semibold py-3"
            >
              Cancel
            </button>
            <button onClick={handleSignOut} className="flex-1 btn-danger py-3">
              Sign Out
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="glass-card p-4">
      <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-1">{title}</p>
      <div className="flex flex-col divide-y divide-white/10">{children}</div>
    </div>
  );
}

function SettingsRow({ label, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center justify-between py-3 text-left">
      <span className="text-sm text-body-dark">{label}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-white/30">
        <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-sm text-body-dark">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full relative transition-colors ${checked ? "bg-emerald" : "bg-white/15"}`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className="relative w-full max-w-[430px] rounded-t-3xl p-6 animate-fade-in"
        style={{
          background: "rgba(13, 43, 85, 0.95)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        {children}
      </div>
    </div>
  );
}
