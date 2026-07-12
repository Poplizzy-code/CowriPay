import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import PinEntry from "../components/PinEntry.jsx";
import LoadingButton from "../components/LoadingButton.jsx";

const PHONE_RE = /^0\d{10}$/;

export default function Login() {
  const { allUsers, login } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState("phone");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const handleContinue = () => {
    const trimmed = phone.trim();

    if (!PHONE_RE.test(trimmed)) {
      setPhoneError("Enter a valid 11-digit phone number.");
      return;
    }

    const exists = allUsers.some((u) => u.phone === trimmed);
    if (!exists) {
      setPhoneError("No account found with this phone number.");
      return;
    }

    setPhoneError("");
    setStep("pin");
  };

  const handleBack = () => {
    if (step === "pin") {
      setStep("phone");
      setPinError("");
    } else {
      navigate("/");
    }
  };

  const handlePinComplete = (pin) => {
    const result = login(phone.trim(), pin);

    if (!result.success) {
      setPinError(result.error);
      setAttempt((a) => a + 1);
      return;
    }

    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Sign In" onBack={handleBack} />

      {step === "phone" && (
        <div className="flex-1 flex flex-col p-5 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-subtext-dark">Phone Number</span>
            <input
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
              placeholder="080XXXXXXXX"
              className={`input-glass text-sm ${phoneError ? "border-red-400" : ""}`}
            />
            {phoneError && <span className="text-xs text-red-400">{phoneError}</span>}
          </label>

          <LoadingButton onClick={handleContinue} className="w-full btn-primary mt-2">
            Continue
          </LoadingButton>
        </div>
      )}

      {step === "pin" && (
        <div className="flex-1 flex flex-col">
          <PinEntry
            resetKey={attempt}
            title="Enter your PIN"
            subtitle="Enter your 4-digit PIN to sign in"
            error={pinError}
            onComplete={handlePinComplete}
          />
        </div>
      )}
    </div>
  );
}
