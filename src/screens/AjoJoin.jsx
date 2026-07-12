import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import PinEntry from "../components/PinEntry.jsx";
import LoadingButton from "../components/LoadingButton.jsx";
import { formatCurrency } from "../utils/format.js";

export default function AjoJoin() {
  const { currentUser, previewAjoGroupByCode, joinAjoGroup } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [code, setCode] = useState("");
  const [preview, setPreview] = useState(null);
  const [lookupError, setLookupError] = useState("");
  const [acknowledgedVerification, setAcknowledgedVerification] = useState(false);
  const [bidAmount, setBidAmount] = useState("");
  const [stage, setStage] = useState("code");
  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);

  if (!currentUser) return null;

  const handleLookup = () => {
    if (code.length !== 6) {
      setLookupError("Enter the 6-digit group code.");
      return;
    }
    const result = previewAjoGroupByCode(code);
    if (!result) {
      setLookupError("No group found with this code.");
      setPreview(null);
      return;
    }
    setLookupError("");
    setPreview(result);
  };

  const needsVerificationWarning =
    preview?.group.requireEmploymentVerification && !currentUser.employerVerified?.verified;
  const insuranceDeposit = preview
    ? Math.round((preview.group.contributionAmount * preview.group.insurancePoolPct) / 100)
    : 0;

  const handleJoinTap = () => {
    if (currentUser.ajoBlacklisted) {
      showToast("Your account is flagged for a previous Ajo default. Clear it before joining a new group.", "error");
      return;
    }
    if (needsVerificationWarning && !acknowledgedVerification) {
      setAcknowledgedVerification(true);
      return;
    }
    setStage("pin");
  };

  const handlePinComplete = (pin) => {
    if (pin !== currentUser.pin) {
      setPinError("Incorrect PIN");
      setAttempt((a) => a + 1);
      return;
    }
    const result = joinAjoGroup(preview.group.id, currentUser.id, { bidAmount: Number(bidAmount) || 0 });
    if (!result.success) {
      setPinError(result.error);
      setAttempt((a) => a + 1);
      return;
    }
    showToast(`You've joined ${preview.group.name}!`);
    navigate(`/ajo/group/${preview.group.id}`, { replace: true });
  };

  if (stage === "pin" && preview) {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Join Ajo Group" onBack={() => setStage("code")} />
        <PinEntry
          resetKey={attempt}
          title="Enter PIN to confirm"
          subtitle={`Deposit ${formatCurrency(insuranceDeposit)} to join ${preview.group.name}`}
          error={pinError}
          onComplete={handlePinComplete}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Join Ajo Group" />

      <div className="flex-1 overflow-y-auto px-5 pb-8 flex flex-col gap-4 no-scrollbar">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Enter 6-digit group code</span>
          <input
            inputMode="numeric"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
              setPreview(null);
              setLookupError("");
              setAcknowledgedVerification(false);
            }}
            placeholder="123456"
            className="input-glass text-center font-mono text-2xl tracking-[0.3em]"
          />
          {lookupError && <span className="text-xs text-red-400">{lookupError}</span>}
        </label>

        {!preview && (
          <LoadingButton onClick={handleLookup} className="w-full btn-primary">
            Find Group
          </LoadingButton>
        )}

        {preview && (
          <>
            <div className="glass-card p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{preview.group.emoji}</span>
                <div>
                  <p className="font-semibold text-white">{preview.group.name}</p>
                  <p className="text-xs text-subtext-dark">Organised by {preview.organiserName}</p>
                </div>
              </div>
              <div className="border-t border-white/10 pt-2 flex flex-col gap-1.5">
                <Row label="Contribution" value={`${formatCurrency(preview.group.contributionAmount)} / ${preview.group.frequency.toLowerCase()}`} />
                <Row label="Members" value={`${preview.group.members.length}/${preview.group.maxMembers}`} />
                <Row label="Collection Order" value={preview.group.collectionOrderMethod} />
              </div>
            </div>

            <div className="glass-card p-4">
              <p className="text-xs text-subtext-dark mb-2">Members</p>
              <div className="flex flex-wrap gap-2">
                {preview.memberNames.map((name, i) => (
                  <span key={i} className="text-xs bg-white/10 px-2.5 py-1 rounded-full text-white">
                    {name}
                  </span>
                ))}
              </div>
            </div>

            {preview.group.collectionOrderMethod === "bidding" && (
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-subtext-dark">Your bid (optional — higher bid = earlier position)</span>
                <input
                  inputMode="numeric"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value.replace(/\D/g, ""))}
                  placeholder="₦0"
                  className="input-glass text-sm"
                />
              </label>
            )}

            {needsVerificationWarning && acknowledgedVerification && (
              <div className="glass-card p-4 border border-gold/40">
                <p className="text-sm text-gold">
                  ⚠️ This group requires verified income. Your account has no employer verified on CowriPay. The
                  group admin will see this. Proceed?
                </p>
              </div>
            )}

            <div className="glass-card p-4">
              <p className="text-sm text-body-dark">
                Joining requires {formatCurrency(insuranceDeposit)} insurance deposit ({preview.group.insurancePoolPct}%
                of {formatCurrency(preview.group.contributionAmount)}). This protects all members.
              </p>
            </div>

            <div className="flex-1" />
            <LoadingButton onClick={handleJoinTap} className="w-full btn-primary">
              {needsVerificationWarning && !acknowledgedVerification ? "Continue" : "Join Group"}
            </LoadingButton>
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-sm gap-3">
      <span className="text-subtext-dark shrink-0">{label}</span>
      <span className="font-medium text-white text-right">{value}</span>
    </div>
  );
}
