import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import LoadingButton from "../components/LoadingButton.jsx";
import { formatCurrency } from "../utils/format.js";
import { COLLECTION_ORDER_METHODS } from "../utils/ajoEngine.js";

const EMOJIS = ["👥", "💰", "🏦", "🎯", "🤝", "💼", "🏠", "🎉", "👨‍👩‍👧‍👦", "🌟"];

const emptyForm = {
  name: "",
  emoji: "👥",
  description: "",
  type: "private",
  contributionAmount: "",
  frequency: "Monthly",
  maxMembers: "",
  startDate: new Date().toISOString().split("T")[0],
  insurancePoolPct: 5,
  requireGuarantorOver100k: false,
  requireEmploymentVerification: false,
  latePenaltyPerDay: "500",
  autoDebitEnabled: true,
  collectionOrderMethod: "random",
};

export default function AjoCreate() {
  const { currentUser, createAjoGroup } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [createdGroup, setCreatedGroup] = useState(null);

  if (!currentUser) return null;

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateStep = () => {
    const e = {};
    if (step === 1 && form.name.trim().length < 3) e.name = "Enter a group name (min 3 characters)";
    if (step === 2) {
      if (!form.contributionAmount || Number(form.contributionAmount) <= 0) e.contributionAmount = "Enter a valid amount";
      if (!form.maxMembers || Number(form.maxMembers) < 2) e.maxMembers = "Enter at least 2 members";
      if (!form.startDate) e.startDate = "Select a start date";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = () => {
    if (!validateStep()) return;
    if (step < 5) setStep((s) => s + 1);
    else handleCreate();
  };

  const handleBack = () => {
    if (step === 1) {
      navigate(-1);
      return;
    }
    setStep((s) => s - 1);
  };

  const insuranceDeposit = Math.round((Number(form.contributionAmount || 0) * form.insurancePoolPct) / 100);

  const handleCreate = () => {
    const result = createAjoGroup(currentUser.id, {
      ...form,
      contributionAmount: Number(form.contributionAmount),
      maxMembers: Number(form.maxMembers),
      latePenaltyPerDay: Number(form.latePenaltyPerDay) || 0,
      description: form.description.trim(),
      name: form.name.trim(),
    });
    if (!result.success) {
      showToast(result.error, "error");
      return;
    }
    setCreatedGroup(result.group);
  };

  const handleShareCode = async () => {
    const text = `Join my Ajo group "${createdGroup.name}" on CowriPay! Use code: ${createdGroup.code}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // user cancelled share sheet
      }
    } else {
      await navigator.clipboard.writeText(text);
      showToast("Invite copied to clipboard!");
    }
  };

  if (createdGroup) {
    return (
      <div className="flex-1 flex flex-col px-6 animate-screen-in">
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald flex items-center justify-center animate-pop-in animate-success-pulse">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M5 13L10 18L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="font-bold text-xl text-white mt-2">
            {createdGroup.emoji} {createdGroup.name} Created!
          </p>
          <p className="text-sm text-subtext-dark">Share this code with people you want to invite</p>
          <div className="glass-card px-8 py-4 mt-2">
            <p className="text-xs text-subtext-dark text-center">Group Code</p>
            <p className="font-mono font-bold text-white tracking-[0.3em] text-3xl text-center">{createdGroup.code}</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 mb-8">
          <button onClick={handleShareCode} className="w-full btn-secondary font-semibold py-3.5">
            Share Code
          </button>
          <button onClick={() => navigate(`/ajo/group/${createdGroup.id}`, { replace: true })} className="w-full btn-primary">
            Go to Group
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Create Ajo Group" onBack={handleBack} step={step} totalSteps={5} />

      {step === 1 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <Field label="Group Name" error={errors.name}>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. Office Ladies Ajo 2026"
              className={inputClass(errors.name)}
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-subtext-dark">Group Emoji</span>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => set("emoji", emoji)}
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-xl ${
                    form.emoji === emoji ? "bg-gold/20 border border-gold" : "bg-white/5 border border-white/15"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <Field label="Description (optional)">
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
              placeholder="What's this group for?"
              className="input-glass text-sm resize-none"
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-subtext-dark">Group Type</span>
            <div className="flex gap-2">
              {[
                { key: "private", label: "Private (invite only)" },
                { key: "semi-public", label: "Semi-public (join by code)" },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => set("type", t.key)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border ${
                    form.type === t.key ? "bg-gold/15 border-gold text-white" : "bg-white/5 border-white/15 text-body-dark"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1" />
          <button onClick={handleContinue} className="w-full btn-primary">
            Continue
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <Field label="Contribution Amount per Cycle (₦)" error={errors.contributionAmount}>
            <input
              inputMode="numeric"
              value={form.contributionAmount}
              onChange={(e) => set("contributionAmount", e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 10000"
              className={inputClass(errors.contributionAmount)}
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-subtext-dark">Frequency</span>
            <div className="flex gap-2">
              {["Weekly", "Monthly"].map((f) => (
                <button
                  key={f}
                  onClick={() => set("frequency", f)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold ${
                    form.frequency === f ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy" : "bg-white/10 border border-white/15 text-body-dark"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <Field label="Maximum Members" error={errors.maxMembers}>
            <input
              inputMode="numeric"
              value={form.maxMembers}
              onChange={(e) => set("maxMembers", e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 10"
              className={inputClass(errors.maxMembers)}
            />
          </Field>

          <Field label="Start Date" error={errors.startDate}>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => set("startDate", e.target.value)}
              className={inputClass(errors.startDate)}
            />
          </Field>

          <Field label="Currency">
            <input value="Nigerian Naira (₦)" disabled className="input-glass text-sm opacity-60" />
          </Field>

          <div className="flex-1" />
          <button onClick={handleContinue} className="w-full btn-primary">
            Continue
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="flex-1 flex flex-col p-5 gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-subtext-dark">Insurance Pool</span>
              <span className="text-sm font-bold text-gold">{form.insurancePoolPct}%</span>
            </div>
            <input
              type="range"
              min={2}
              max={10}
              value={form.insurancePoolPct}
              onChange={(e) => set("insurancePoolPct", Number(e.target.value))}
              className="w-full accent-gold"
            />
            <p className="text-xs text-white/35">Recommended: 5%. Covers one missed payment per member.</p>
          </div>

          <ToggleField
            label="Require guarantor for collections over ₦100,000"
            checked={form.requireGuarantorOver100k}
            onChange={(v) => set("requireGuarantorOver100k", v)}
          />

          <ToggleField
            label="Require employment verification"
            checked={form.requireEmploymentVerification}
            onChange={(v) => set("requireEmploymentVerification", v)}
          />

          <Field label="Penalty for Late Payment (₦ per day)">
            <input
              inputMode="numeric"
              value={form.latePenaltyPerDay}
              onChange={(e) => set("latePenaltyPerDay", e.target.value.replace(/\D/g, ""))}
              className="input-glass text-sm"
            />
          </Field>

          <ToggleField
            label="Auto-debit enabled"
            checked={form.autoDebitEnabled}
            onChange={(v) => set("autoDebitEnabled", v)}
          />
          {!form.autoDebitEnabled && (
            <p className="text-xs text-red-400 -mt-3">
              ⚠️ Turning off auto-debit is strongly discouraged — members will need to remember to pay manually,
              increasing default risk.
            </p>
          )}

          <div className="flex-1" />
          <button onClick={handleContinue} className="w-full btn-primary">
            Continue
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <h2 className="text-white font-semibold">How will collection order be decided?</h2>
          <div className="flex flex-col gap-2">
            {COLLECTION_ORDER_METHODS.map((m) => (
              <button
                key={m.key}
                onClick={() => set("collectionOrderMethod", m.key)}
                className={`p-4 rounded-2xl border text-left ${
                  form.collectionOrderMethod === m.key ? "bg-gold/15 border-gold" : "bg-white/5 border-white/15"
                }`}
              >
                <p className="font-semibold text-white text-sm">{m.label}</p>
                <p className="text-xs text-subtext-dark mt-0.5">{m.description}</p>
              </button>
            ))}
          </div>

          <div className="flex-1" />
          <button onClick={handleContinue} className="w-full btn-primary">
            Continue
          </button>
        </div>
      )}

      {step === 5 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <div className="glass-card p-4 flex flex-col gap-2.5">
            <SummaryRow label="Group" value={`${form.emoji} ${form.name}`} />
            <SummaryRow label="Type" value={form.type === "private" ? "Private" : "Semi-public"} />
            <SummaryRow label="Contribution" value={`${formatCurrency(Number(form.contributionAmount || 0))} / ${form.frequency.toLowerCase()}`} />
            <SummaryRow label="Max Members" value={form.maxMembers} />
            <SummaryRow label="Start Date" value={form.startDate} />
            <SummaryRow label="Insurance Pool" value={`${form.insurancePoolPct}%`} />
            <SummaryRow label="Guarantor Required (>₦100k)" value={form.requireGuarantorOver100k ? "Yes" : "No"} />
            <SummaryRow label="Employment Verification" value={form.requireEmploymentVerification ? "Required" : "Not required"} />
            <SummaryRow label="Late Penalty" value={`${formatCurrency(Number(form.latePenaltyPerDay || 0))}/day`} />
            <SummaryRow label="Auto-debit" value={form.autoDebitEnabled ? "Enabled" : "Disabled"} />
            <SummaryRow
              label="Collection Order"
              value={COLLECTION_ORDER_METHODS.find((m) => m.key === form.collectionOrderMethod)?.label}
            />
          </div>

          <div className="glass-balance-card p-4">
            <p className="text-label-caps">Insurance Deposit</p>
            <p className="text-sm text-white mt-1">
              Each member will deposit {formatCurrency(insuranceDeposit)} as protection ({form.insurancePoolPct}% of{" "}
              {formatCurrency(Number(form.contributionAmount || 0))}).
            </p>
          </div>

          <div className="flex-1" />
          <LoadingButton onClick={handleContinue} className="w-full btn-primary">
            Create Group
          </LoadingButton>
        </div>
      )}
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-subtext-dark">{label}</span>
      {children}
      {error && <span className="text-xs text-red-400">{error}</span>}
    </label>
  );
}

function ToggleField({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-subtext-dark pr-3">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${checked ? "bg-emerald" : "bg-white/15"}`}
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

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between text-sm gap-3">
      <span className="text-subtext-dark shrink-0">{label}</span>
      <span className="font-medium text-white text-right">{value}</span>
    </div>
  );
}

function inputClass(hasError) {
  return `input-glass text-sm ${hasError ? "border-red-400" : ""}`;
}
