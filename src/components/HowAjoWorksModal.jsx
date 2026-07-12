const GUARANTEES = [
  "Auto-debit on contribution day — no manual transfers",
  "Escrow before collection — you pre-commit before receiving",
  "BVN-linked identity at full launch — no escape via new account",
  "5% insurance pool — covers one missed payment",
  "Salary auto-debit for verified employees",
  "Ajo credit score — defaulters permanently flagged",
];

export default function HowAjoWorksModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className="relative w-full max-w-[430px] rounded-t-3xl p-6 animate-fade-in flex flex-col gap-4"
        style={{
          background: "rgba(13, 43, 85, 0.97)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(255,255,255,0.12)",
          maxHeight: "85vh",
          overflowY: "auto",
        }}
      >
        <h2 className="font-bold text-white text-lg">CowriPay Ajo — Honest Protection</h2>

        <div className="glass-card p-4 flex flex-col gap-2" style={{ borderColor: "rgba(16,185,129,0.4)", borderWidth: 1 }}>
          <p className="text-xs font-semibold text-emerald uppercase tracking-wide">What we guarantee</p>
          {GUARANTEES.map((g) => (
            <div key={g} className="flex items-start gap-2">
              <span className="text-emerald text-sm shrink-0">✓</span>
              <span className="text-xs text-body-dark leading-relaxed">{g}</span>
            </div>
          ))}
        </div>

        <div className="glass-card p-4 flex flex-col gap-2" style={{ borderColor: "rgba(201,146,43,0.4)", borderWidth: 1 }}>
          <p className="text-xs font-semibold text-gold uppercase tracking-wide">Our limitations</p>
          <p className="text-xs text-white/60 italic">We believe in transparency. No system is perfect.</p>
          <div className="flex items-start gap-2">
            <span className="text-gold text-sm shrink-0">•</span>
            <span className="text-xs text-body-dark leading-relaxed">
              If a member completely exits CowriPay with no verified income, full recovery may require civil action.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-gold text-sm shrink-0">•</span>
            <span className="text-xs text-body-dark leading-relaxed">
              CowriPay provides full transaction evidence for any legal proceedings.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-gold text-sm shrink-0">•</span>
            <span className="text-xs text-body-dark leading-relaxed">
              We cannot act as a court — we act as your strongest protection layer.
            </span>
          </div>
        </div>

        <div className="glass-card p-4 flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-white/50">Traditional Ajo</span>
            <span className="text-xs font-semibold text-red-400">No protection. No recourse.</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-white/10">
            <span className="text-xs text-white/50">CowriPay Ajo</span>
            <span className="text-xs font-semibold text-emerald text-right max-w-[220px]">
              Multiple protection layers covering 95% of default scenarios.
            </span>
          </div>
        </div>

        <button onClick={onClose} className="w-full btn-primary">
          Close
        </button>
      </div>
    </div>
  );
}
