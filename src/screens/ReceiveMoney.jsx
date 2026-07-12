import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";

export default function ReceiveMoney() {
  const { currentUser } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) navigate("/", { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const qrValue = JSON.stringify({
    bank: "CowriPay",
    accountNumber: currentUser.accountNumber,
    name: currentUser.fullName,
  });

  const shareText = `Send money to ${currentUser.fullName} on CowriPay: Account Number ${currentUser.accountNumber}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentUser.accountNumber);
    showToast("Copied to clipboard", "info");
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
      } catch {
        // user cancelled share sheet — no action needed
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      showToast("Copied to clipboard", "info");
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Receive Money" />

      <div className="flex-1 flex flex-col items-center px-6 pt-6 gap-5">
        <div className="w-full glass-balance-card p-5 flex flex-col items-center gap-1 text-center">
          <p className="text-white font-semibold text-lg">{currentUser.fullName}</p>
          <p className="text-gold font-extrabold text-2xl tracking-wide">
            {currentUser.accountNumber}
          </p>
          <p className="text-white/60 text-sm">CowriPay</p>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-lg">
          <QRCodeSVG value={qrValue} size={180} fgColor="#0D2B55" />
        </div>
        <p className="text-xs text-subtext-dark -mt-2 text-center">
          Scan this QR code to get my CowriPay account details
        </p>

        <div className="flex-1" />

        <div className="w-full flex flex-col gap-3 pb-8">
          <button onClick={handleCopy} className="btn-secondary font-semibold py-3.5">
            Copy Account Number
          </button>
          <button onClick={handleShare} className="w-full btn-primary">
            Share Account Details
          </button>
        </div>
      </div>
    </div>
  );
}
