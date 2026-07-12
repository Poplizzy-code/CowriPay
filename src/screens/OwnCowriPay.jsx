import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import CowrieLogo from "../components/CowrieLogo.jsx";
import { formatCurrency } from "../utils/format.js";

const BENEFITS = [
  { title: "Own Real Equity", body: "Not just a user, a shareholder." },
  { title: "NGX Listing", body: "Wealth event stays in Nigeria." },
  { title: "Early Entry", body: "Lowest price this equity will ever be." },
];

export default function OwnCowriPay() {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const [founderInterests, setFounderInterests] = useLocalStorage("cowripay_founder_interests", []);

  const [fullName, setFullName] = useState(currentUser?.fullName || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!currentUser) return null;

  const handleSubmit = () => {
    if (!fullName.trim()) {
      setError("Enter your full name");
      return;
    }
    if (!phone.trim()) {
      setError("Enter your phone number");
      return;
    }
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError("Enter an amount you're interested in investing");
      return;
    }

    setError("");
    setFounderInterests((prev) => [
      ...prev,
      {
        id: `founder_${Date.now()}`,
        userId: currentUser.id,
        fullName: fullName.trim(),
        phone: phone.trim(),
        amountInterested: numericAmount,
        createdAt: new Date().toISOString(),
      },
    ]);
    setSubmitted(true);
  };

  if (submitted) {
    const firstName = fullName.trim().split(" ")[0];
    return (
      <div className="flex-1 flex flex-col bg-navy px-6">
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald flex items-center justify-center animate-pop-in">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M5 13L10 18L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="text-white font-semibold text-lg">
            Thank you {firstName}. We will contact you at {phone.trim()} when founding investment rounds
            open. Welcome to the future of Nigerian finance.
          </p>
        </div>
        <button
          onClick={() => navigate("/dashboard", { replace: true })}
          className="w-full bg-gold text-white font-semibold rounded-xl py-3.5 mb-8"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-navy">
      <div className="flex flex-col items-center gap-3 px-6 pt-8 pb-6 text-center">
        <CowrieLogo size={56} />
        <h1 className="text-white font-extrabold text-2xl leading-tight">Be Part of Something Historic</h1>
        <div className="w-12 h-[3px] rounded-full bg-gold" />
      </div>

      <div className="px-6 flex flex-col gap-4 text-white/80 text-sm leading-relaxed">
        <p>
          CowriPay is Nigeria's first community-owned fintech platform. We are building toward a
          listing on the Nigerian Stock Exchange — so that the wealth created by Nigerian users
          stays in Nigerian hands.
        </p>
        <p>
          Unlike OPay and PalmPay — owned by Chinese investors — CowriPay is Nigerian. When
          CowriPay succeeds, you succeed.
        </p>
        <p>
          Before our public listing, we are opening founding investment opportunities to Nigerians
          who believe in this vision.
        </p>
      </div>

      <div className="flex flex-col gap-3 px-6 pt-6">
        {BENEFITS.map((b) => (
          <div
            key={b.title}
            className="rounded-2xl p-4"
            style={{ background: "linear-gradient(135deg, #10B981, #059669)" }}
          >
            <p className="text-white font-semibold">{b.title}</p>
            <p className="text-white/80 text-sm">{b.body}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-t-3xl mt-6 p-6 flex flex-col gap-4">
        <h2 className="font-semibold text-navy text-lg">Join the Founding Investors List</h2>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink/70">Full Name</span>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink/70">Phone</span>
          <input
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink/70">Amount Interested In</span>
          <input
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 500000"
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
          />
          {amount && <span className="text-xs text-ink/40">{formatCurrency(Number(amount))}</span>}
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button onClick={handleSubmit} className="w-full btn-success py-3.5 mb-4">
          Join the Founding Investors List
        </button>
      </div>
    </div>
  );
}
