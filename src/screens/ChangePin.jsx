import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import PinEntry from "../components/PinEntry.jsx";

const TITLES = {
  current: "Enter Current PIN",
  new: "Create New PIN",
  confirm: "Confirm New PIN",
};

const SUBTITLES = {
  current: "Enter your current 4-digit PIN",
  new: "Choose a new 4-digit PIN",
  confirm: "Re-enter your new PIN to confirm",
};

export default function ChangePin() {
  const { currentUser, changePin } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stage, setStage] = useState("current");
  const [newPinDraft, setNewPinDraft] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  if (!currentUser) return null;

  const handleBack = () => {
    if (stage === "new") {
      setStage("current");
      setError("");
    } else if (stage === "confirm") {
      setStage("new");
      setNewPinDraft(null);
      setError("");
    } else {
      navigate(-1);
    }
  };

  const handleComplete = (pin) => {
    if (stage === "current") {
      if (pin !== currentUser.pin) {
        setError("Incorrect PIN");
        setAttempt((a) => a + 1);
        return;
      }
      setError("");
      setAttempt((a) => a + 1);
      setStage("new");
      return;
    }

    if (stage === "new") {
      setNewPinDraft(pin);
      setError("");
      setAttempt((a) => a + 1);
      setStage("confirm");
      return;
    }

    if (pin !== newPinDraft) {
      setError("PINs didn't match. Please try again.");
      setNewPinDraft(null);
      setAttempt((a) => a + 1);
      setStage("new");
      return;
    }

    changePin(currentUser.id, pin);
    showToast("PIN changed successfully");
    navigate("/profile", { replace: true });
  };

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Change PIN" onBack={handleBack} />
      <PinEntry
        resetKey={`${stage}-${attempt}`}
        title={TITLES[stage]}
        subtitle={SUBTITLES[stage]}
        error={error}
        onComplete={handleComplete}
      />
    </div>
  );
}
