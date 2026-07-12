import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { formatCurrency } from "../utils/format.js";
import { getBusinessType } from "../utils/businessTypes.js";

export default function AccountSwitcher() {
  const { accounts, activeAccount, switchAccount } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!activeAccount) return null;

  const handleSelect = (account) => {
    switchAccount(account.id);
    setOpen(false);
    navigate(account.type === "personal" ? "/dashboard" : "/business-dashboard", { replace: true });
  };

  const handleAddBusiness = () => {
    setOpen(false);
    navigate("/register-business");
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="self-start flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium text-white"
        style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)" }}
      >
        {activeAccount.label} <span className="text-[10px]">▾</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div
            className="relative w-full max-w-[430px] rounded-t-3xl p-5 animate-fade-in flex flex-col gap-3"
            style={{
              background: "rgba(13, 43, 85, 0.97)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              borderTop: "1px solid rgba(255,255,255,0.12)",
              maxHeight: "80vh",
              overflowY: "auto",
            }}
          >
            <p className="text-white font-semibold text-base mb-1">Your Accounts</p>

            {accounts.map((account) => {
              const isActive = account.id === activeAccount.id;
              const icon = account.type === "personal" ? "👤" : getBusinessType(account.businessType).emoji;
              return (
                <button
                  key={account.id}
                  onClick={() => handleSelect(account)}
                  className="glass-card p-3.5 flex items-center gap-3 text-left"
                >
                  <div className="w-10 h-10 rounded-full icon-circle-glass flex items-center justify-center text-lg shrink-0">
                    {icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white text-sm truncate">{account.label}</p>
                    <p className="text-xs text-subtext-dark">{account.accountNumber}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-white">{formatCurrency(account.balance)}</p>
                    {isActive && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald/15 text-emerald">
                        Active
                      </span>
                    )}
                  </div>
                </button>
              );
            })}

            <button
              onClick={handleAddBusiness}
              className="flex items-center gap-3 px-3.5 py-3 rounded-2xl border border-dashed border-white/20 text-left"
            >
              <div className="w-10 h-10 rounded-full icon-circle-glass flex items-center justify-center text-gold shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-white">Add Business Account</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
