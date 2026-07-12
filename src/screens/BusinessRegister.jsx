import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import Spinner from "../components/Spinner.jsx";
import { BUSINESS_TYPES, BUSINESS_CATEGORIES } from "../utils/businessTypes.js";
import { NIGERIAN_STATES } from "../utils/nigerianStates.js";
import { getLGAsForState } from "../utils/nigerianLGAs.js";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 80 }, (_, i) => CURRENT_YEAR - i);

const emptyForm = {
  businessType: null,
  businessName: "",
  category: "",
  description: "",
  yearEstablished: "",
  address: "",
  state: "",
  lga: "",
  city: "",
  businessPhone: "",
  businessEmail: "",
  website: "",
  repName: "",
  repRole: "",
  cacNumber: "",
  tin: "",
};

export default function BusinessRegister() {
  const { currentUser, registerBusiness } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => ({ ...emptyForm, repName: currentUser?.fullName || "" }));
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState("form");
  const [createdBusiness, setCreatedBusiness] = useState(null);

  if (!currentUser) return null;

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateStep = () => {
    const e = {};
    if (step === 1) {
      if (!form.businessType) e.businessType = "Select a business type";
    }
    if (step === 2) {
      if (form.businessName.trim().length < 2) e.businessName = "Enter a business name";
      if (!form.category) e.category = "Select a category";
      if (!form.yearEstablished) e.yearEstablished = "Select a year";
    }
    if (step === 3) {
      if (!form.address.trim()) e.address = "Enter a business address";
      if (!form.state) e.state = "Select a state";
      if (!form.lga) e.lga = "Select an LGA";
      if (!form.city.trim()) e.city = "Enter a city/town";
    }
    if (step === 4) {
      if (!/^0\d{10}$/.test(form.businessPhone.trim())) e.businessPhone = "Enter a valid 11-digit phone number";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.businessEmail.trim())) e.businessEmail = "Enter a valid email";
      if (!form.repName.trim()) e.repName = "Enter representative name";
      if (!form.repRole.trim()) e.repRole = "Enter your role/title";
    }
    if (step === 5) {
      if (!form.cacNumber.trim()) e.cacNumber = "Enter your CAC registration number";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = () => {
    if (!validateStep()) return;
    if (step < 5) {
      setStep((s) => s + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step === 1) {
      navigate(-1);
      return;
    }
    setStep((s) => s - 1);
  };

  const handleSubmit = () => {
    setStage("loading");
    setTimeout(() => {
      const result = registerBusiness(currentUser.id, {
        businessType: form.businessType,
        businessName: form.businessName.trim(),
        category: form.category,
        description: form.description.trim(),
        yearEstablished: form.yearEstablished,
        address: form.address.trim(),
        state: form.state,
        lga: form.lga,
        city: form.city.trim(),
        businessPhone: form.businessPhone.trim(),
        businessEmail: form.businessEmail.trim(),
        website: form.website.trim(),
        repName: form.repName.trim(),
        repRole: form.repRole.trim(),
        cacNumber: form.cacNumber.trim(),
        tin: form.tin.trim(),
      });
      setCreatedBusiness(result.business);
      setStage("success");
    }, 2000);
  };

  if (stage === "loading") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
        <Spinner size={36} color="#C9922B" />
        <p className="text-white font-semibold">Reviewing your application...</p>
      </div>
    );
  }

  if (stage === "success" && createdBusiness) {
    return (
      <div className="flex-1 flex flex-col px-6 animate-screen-in">
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald flex items-center justify-center animate-pop-in animate-success-pulse">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M5 13L10 18L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="font-bold text-xl text-white mt-2">Business Account Created!</p>
          <p className="text-body-dark">{createdBusiness.businessName}</p>
          <div className="glass-card px-5 py-3 mt-2">
            <p className="text-xs text-subtext-dark">Account Number</p>
            <p className="font-mono font-bold text-white tracking-wider text-lg">{createdBusiness.accountNumber}</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/business-dashboard", { replace: true })}
          className="w-full btn-primary mb-8"
        >
          Open Business Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Register a Business" onBack={handleBack} step={step} totalSteps={5} />

      {step === 1 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <h1 className="text-white text-lg font-bold">What type of business are you registering?</h1>
          {errors.businessType && <p className="text-xs text-red-400">{errors.businessType}</p>}
          <div className="grid grid-cols-2 gap-3">
            {BUSINESS_TYPES.map((t) => (
              <button
                key={t.key}
                onClick={() => set("businessType", t.key)}
                className={`glass-card p-4 flex flex-col items-center gap-2 text-center ${
                  form.businessType === t.key ? "border border-gold" : ""
                }`}
                style={form.businessType === t.key ? { background: "rgba(201,146,43,0.15)" } : undefined}
              >
                <span className="text-3xl">{t.emoji}</span>
                <span className="text-xs font-semibold text-white leading-tight">{t.label}</span>
              </button>
            ))}
          </div>
          <div className="flex-1" />
          <button onClick={handleContinue} className="w-full btn-primary">
            Continue
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <Field label="Business / Organisation Name" error={errors.businessName}>
            <input
              value={form.businessName}
              onChange={(e) => set("businessName", e.target.value)}
              placeholder="e.g. Bukunmi Ventures"
              className={inputClass(errors.businessName)}
            />
          </Field>

          <Field label="Business Category" error={errors.category}>
            <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inputClass(errors.category)}>
              <option value="" className="text-navy">Select category</option>
              {BUSINESS_CATEGORIES.map((c) => (
                <option key={c} value={c} className="text-navy">{c}</option>
              ))}
            </select>
          </Field>

          <Field label={`Business Description (${form.description.length}/200)`}>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value.slice(0, 200))}
              placeholder="What does your business do?"
              rows={3}
              className="input-glass text-sm resize-none"
            />
          </Field>

          <Field label="Year Established" error={errors.yearEstablished}>
            <select
              value={form.yearEstablished}
              onChange={(e) => set("yearEstablished", e.target.value)}
              className={inputClass(errors.yearEstablished)}
            >
              <option value="" className="text-navy">Select year</option>
              {YEARS.map((y) => (
                <option key={y} value={y} className="text-navy">{y}</option>
              ))}
            </select>
          </Field>

          <div className="flex-1" />
          <button onClick={handleContinue} className="w-full btn-primary">
            Continue
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <Field label="Business Address" error={errors.address}>
            <input
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              placeholder="Street address"
              className={inputClass(errors.address)}
            />
          </Field>

          <Field label="State" error={errors.state}>
            <select
              value={form.state}
              onChange={(e) => {
                set("state", e.target.value);
                set("lga", "");
              }}
              className={inputClass(errors.state)}
            >
              <option value="" className="text-navy">Select state</option>
              {NIGERIAN_STATES.map((s) => (
                <option key={s} value={s} className="text-navy">{s}</option>
              ))}
            </select>
          </Field>

          <Field label="LGA" error={errors.lga}>
            <select
              value={form.lga}
              onChange={(e) => set("lga", e.target.value)}
              disabled={!form.state}
              className={inputClass(errors.lga)}
            >
              <option value="" className="text-navy">
                {form.state ? "Select LGA" : "Select a state first"}
              </option>
              {getLGAsForState(form.state).map((l) => (
                <option key={l} value={l} className="text-navy">{l}</option>
              ))}
            </select>
          </Field>

          <Field label="City / Town" error={errors.city}>
            <input
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
              placeholder="e.g. Ikeja"
              className={inputClass(errors.city)}
            />
          </Field>

          <div className="flex-1" />
          <button onClick={handleContinue} className="w-full btn-primary">
            Continue
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <Field label="Business Phone Number" error={errors.businessPhone}>
            <input
              inputMode="tel"
              value={form.businessPhone}
              onChange={(e) => set("businessPhone", e.target.value.replace(/\D/g, "").slice(0, 11))}
              placeholder="080XXXXXXXX"
              className={inputClass(errors.businessPhone)}
            />
          </Field>

          <Field label="Business Email" error={errors.businessEmail}>
            <input
              type="email"
              value={form.businessEmail}
              onChange={(e) => set("businessEmail", e.target.value)}
              placeholder="business@example.com"
              className={inputClass(errors.businessEmail)}
            />
          </Field>

          <Field label="Website (optional)">
            <input
              value={form.website}
              onChange={(e) => set("website", e.target.value)}
              placeholder="https://"
              className="input-glass text-sm"
            />
          </Field>

          <Field label="Authorised Representative Name" error={errors.repName}>
            <input
              value={form.repName}
              onChange={(e) => set("repName", e.target.value)}
              className={inputClass(errors.repName)}
            />
          </Field>

          <Field label="Your Role / Title" error={errors.repRole}>
            <input
              value={form.repRole}
              onChange={(e) => set("repRole", e.target.value)}
              placeholder="e.g. CEO, Director, Founder"
              className={inputClass(errors.repRole)}
            />
          </Field>

          <div className="flex-1" />
          <button onClick={handleContinue} className="w-full btn-primary">
            Continue
          </button>
        </div>
      )}

      {step === 5 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <Field label="CAC Registration Number" error={errors.cacNumber}>
            <input
              value={form.cacNumber}
              onChange={(e) => set("cacNumber", e.target.value)}
              placeholder="RC1234567"
              className={inputClass(errors.cacNumber)}
            />
            <p className="text-xs text-white/35 mt-1">Full document verification required at launch.</p>
          </Field>

          <Field label="Tax Identification Number (TIN) — optional">
            <input
              value={form.tin}
              onChange={(e) => set("tin", e.target.value)}
              placeholder="Optional in demo"
              className="input-glass text-sm"
            />
          </Field>

          <div className="flex-1" />
          <button onClick={handleContinue} className="w-full btn-primary">
            Submit Business Account Application
          </button>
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

function inputClass(hasError) {
  return `input-glass text-sm ${hasError ? "border-red-400" : ""}`;
}
