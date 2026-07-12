import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import PinEntry from "../components/PinEntry.jsx";
import LoadingButton from "../components/LoadingButton.jsx";
import { NIGERIAN_STATES } from "../utils/nigerianStates.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^0\d{10}$/;

const emptyForm = {
  fullName: "",
  phone: "",
  email: "",
  dob: "",
  gender: "",
  state: "",
};

export default function Register() {
  const { register } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});

  const [pinStage, setPinStage] = useState("create");
  const [pinDraft, setPinDraft] = useState(null);
  const [pinError, setPinError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === "phone" ? value.replace(/\D/g, "").slice(0, 11) : value;
    setForm({ ...form, [name]: nextValue });
  };

  const validateStep1 = () => {
    const errors = {};

    if (form.fullName.trim().length < 3) {
      errors.fullName = "Enter your full name.";
    }
    if (!PHONE_RE.test(form.phone.trim())) {
      errors.phone = "Enter a valid 11-digit phone number (e.g. 080XXXXXXXX).";
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (!form.dob) {
      errors.dob = "Select your date of birth.";
    } else if (new Date(form.dob) > new Date()) {
      errors.dob = "Date of birth cannot be in the future.";
    }
    if (!form.gender) {
      errors.gender = "Select your gender.";
    }
    if (!form.state) {
      errors.state = "Select your state of origin.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContinue = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      if (pinStage === "confirm") {
        setPinStage("create");
        setPinDraft(null);
        setPinError("");
      } else {
        setStep(1);
      }
    } else {
      navigate("/");
    }
  };

  const finishRegistration = (pin) => {
    const result = register({ ...form, phone: form.phone.trim(), email: form.email.trim(), pin });

    if (!result.success) {
      setPinError(result.error);
      setPinStage("create");
      setPinDraft(null);
      return;
    }

    const firstName = form.fullName.trim().split(" ")[0];
    showToast(`Welcome to CowriPay, ${firstName}! Your AI Money Coach is ready to help.`);
    navigate("/dashboard", { replace: true });
  };

  const handlePinComplete = (pin) => {
    if (pinStage === "create") {
      setPinDraft(pin);
      setPinError("");
      setPinStage("confirm");
    } else {
      if (pin === pinDraft) {
        finishRegistration(pin);
      } else {
        setPinError("PINs didn't match. Please try again.");
        setPinStage("create");
        setPinDraft(null);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Create Account" onBack={handleBack} step={step} totalSteps={2} />

      {step === 1 && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <Field label="Full Name" error={fieldErrors.fullName}>
            <input
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="e.g. Ada Lovelace"
              className={inputClass(fieldErrors.fullName)}
            />
          </Field>

          <Field label="Phone Number" error={fieldErrors.phone}>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="080XXXXXXXX"
              className={inputClass(fieldErrors.phone)}
            />
          </Field>

          <Field label="Email" error={fieldErrors.email}>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={inputClass(fieldErrors.email)}
            />
          </Field>

          <Field label="Date of Birth" error={fieldErrors.dob}>
            <input
              name="dob"
              type="date"
              value={form.dob}
              onChange={handleChange}
              max={new Date().toISOString().split("T")[0]}
              className={inputClass(fieldErrors.dob)}
            />
          </Field>

          <Field label="Gender" error={fieldErrors.gender}>
            <select name="gender" value={form.gender} onChange={handleChange} className={inputClass(fieldErrors.gender)}>
              <option value="" className="text-navy">Select gender</option>
              <option value="Male" className="text-navy">Male</option>
              <option value="Female" className="text-navy">Female</option>
            </select>
          </Field>

          <Field label="State of Origin" error={fieldErrors.state}>
            <select name="state" value={form.state} onChange={handleChange} className={inputClass(fieldErrors.state)}>
              <option value="" className="text-navy">Select state</option>
              {NIGERIAN_STATES.map((s) => (
                <option key={s} value={s} className="text-navy">
                  {s}
                </option>
              ))}
            </select>
          </Field>

          <LoadingButton onClick={handleContinue} className="w-full btn-primary mt-2">
            Continue
          </LoadingButton>

          <p className="text-xs text-white/35 text-center mt-1">
            BVN verification will be required at full launch.
          </p>
        </div>
      )}

      {step === 2 && (
        <div className="flex-1 flex flex-col">
          <PinEntry
            resetKey={pinStage}
            title={pinStage === "create" ? "Create your PIN" : "Confirm your PIN"}
            subtitle={
              pinStage === "create"
                ? "Choose a 4-digit PIN to secure your account"
                : "Re-enter your PIN to confirm"
            }
            error={pinError}
            onComplete={handlePinComplete}
          />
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
