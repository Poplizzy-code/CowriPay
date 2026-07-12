import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ConfirmSheet from "../components/ConfirmSheet.jsx";
import LoadingButton from "../components/LoadingButton.jsx";
import { formatCurrency, formatShortDate } from "../utils/format.js";

const STATUS_STYLES = {
  active: { label: "Active", color: "#10B981", bg: "rgba(16,185,129,0.15)" },
  on_leave: { label: "On Leave", color: "#C9922B", bg: "rgba(201,146,43,0.15)" },
  suspended: { label: "Suspended", color: "#EF4444", bg: "rgba(239,68,68,0.15)" },
};

const emptyDeductions = { pension: "", tax: "", loan: "", custom: "" };

export default function BusinessStaff() {
  const { currentUser, businessAccounts, staff, allUsers, addStaff, updateStaff, removeStaff } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const business = businessAccounts.find((b) => b.ownerUserId === currentUser?.id);
  const businessStaff = staff.filter((s) => s.businessAccountId === business?.id);

  const [view, setView] = useState("list");
  const [selectedStaffId, setSelectedStaffId] = useState(null);

  if (!currentUser || !business) return null;

  const selectedStaff = businessStaff.find((s) => s.id === selectedStaffId) || null;

  if (view === "add") {
    return (
      <AddStaffFlow
        allUsers={allUsers}
        onCancel={() => setView("list")}
        onSave={(data) => {
          const result = addStaff({ businessAccountId: business.id, ...data });
          setView("list");
          showToast(
            result.matched ? `${result.staff.fullName} added to payroll.` : `${result.staff.fullName} added — pending registration.`
          );
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="px-4 pt-5 pb-4 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="w-9 h-9 flex items-center justify-center rounded-full icon-circle-glass -ml-1"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="flex-1 font-semibold text-lg text-white">Staff Management</h1>
        <button onClick={() => setView("add")} className="btn-primary text-xs px-4 py-2.5">
          Add Staff
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-8 flex flex-col gap-3 no-scrollbar">
        {businessStaff.length === 0 && (
          <p className="text-sm text-subtext-dark text-center pt-10">No staff yet. Tap "Add Staff" to get started.</p>
        )}
        {businessStaff.map((s) => {
          const status = STATUS_STYLES[s.status] || STATUS_STYLES.active;
          return (
            <button
              key={s.id}
              onClick={() => setSelectedStaffId(s.id)}
              className="glass-card p-4 flex items-center gap-3 text-left"
            >
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-gold to-[#E8B84B] text-navy flex items-center justify-center font-bold text-sm shrink-0">
                {initials(s.fullName)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white text-sm truncate">{s.fullName}</p>
                <p className="text-xs text-subtext-dark truncate">{s.role} · {s.phone}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-white">{formatCurrency(s.salary)}</p>
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ color: status.color, background: status.bg }}
                >
                  {status.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {selectedStaff && (
        <StaffDetailSheet
          staffMember={selectedStaff}
          onClose={() => setSelectedStaffId(null)}
          onUpdate={(updates) => updateStaff(selectedStaff.id, updates)}
          onRemove={() => {
            removeStaff(selectedStaff.id);
            setSelectedStaffId(null);
            showToast("Staff member removed from payroll.");
          }}
        />
      )}
    </div>
  );
}

function AddStaffFlow({ allUsers, onCancel, onSave }) {
  const [phone, setPhone] = useState("");
  const [manualName, setManualName] = useState("");
  const [role, setRole] = useState("");
  const [salary, setSalary] = useState("");
  const [deductions, setDeductions] = useState(emptyDeductions);
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [error, setError] = useState("");

  const matchedUser = phone.length === 11 ? allUsers.find((u) => u.phone === phone) : null;
  const lookedUp = phone.length === 11;

  const handleSave = () => {
    if (phone.length !== 11) {
      setError("Enter a valid 11-digit phone number.");
      return;
    }
    if (!matchedUser && !manualName.trim()) {
      setError("Enter this person's full name.");
      return;
    }
    if (!role.trim()) {
      setError("Enter a role/title.");
      return;
    }
    if (!salary || Number(salary) <= 0) {
      setError("Enter a valid salary amount.");
      return;
    }
    setError("");
    onSave({
      phone,
      manualName: manualName.trim(),
      role: role.trim(),
      salary: Number(salary),
      deductions: {
        pension: Number(deductions.pension) || 0,
        tax: Number(deductions.tax) || 0,
        loan: Number(deductions.loan) || 0,
        custom: Number(deductions.custom) || 0,
      },
      startDate,
    });
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="px-4 pt-5 pb-4 flex items-center gap-3">
        <button
          onClick={onCancel}
          aria-label="Go back"
          className="w-9 h-9 flex items-center justify-center rounded-full icon-circle-glass -ml-1"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="font-semibold text-lg text-white">Add Staff</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-8 flex flex-col gap-4 no-scrollbar">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Phone Number</span>
          <input
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
            placeholder="080XXXXXXXX"
            className="input-glass text-sm"
          />
        </label>

        {lookedUp && matchedUser && (
          <div className="glass-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold to-[#E8B84B] text-navy flex items-center justify-center font-semibold shrink-0">
              {initials(matchedUser.fullName)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white text-sm truncate">Add {matchedUser.fullName} to payroll?</p>
              <p className="text-xs text-emerald">CowriPay Verified</p>
            </div>
          </div>
        )}

        {lookedUp && !matchedUser && (
          <div className="flex flex-col gap-3">
            <div className="glass-card p-4">
              <p className="text-xs text-subtext-dark leading-relaxed">
                This person doesn't have a CowriPay account yet. You can still add them — they will need to
                register before receiving payroll.
              </p>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-subtext-dark">Full Name</span>
              <input
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="Full name"
                className="input-glass text-sm"
              />
            </label>
          </div>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Role / Title</span>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Cashier, Accountant"
            className="input-glass text-sm"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Salary Amount (₦)</span>
          <input
            inputMode="numeric"
            value={salary}
            onChange={(e) => setSalary(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 150000"
            className="input-glass text-sm"
          />
        </label>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-subtext-dark">Deductions (optional)</span>
          <div className="grid grid-cols-2 gap-2">
            <DeductionInput label="Pension" value={deductions.pension} onChange={(v) => setDeductions((d) => ({ ...d, pension: v }))} />
            <DeductionInput label="Tax" value={deductions.tax} onChange={(v) => setDeductions((d) => ({ ...d, tax: v }))} />
            <DeductionInput label="Loan" value={deductions.loan} onChange={(v) => setDeductions((d) => ({ ...d, loan: v }))} />
            <DeductionInput label="Custom" value={deductions.custom} onChange={(v) => setDeductions((d) => ({ ...d, custom: v }))} />
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Start Date</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input-glass text-sm"
          />
        </label>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <LoadingButton onClick={handleSave} className="w-full btn-primary mt-2">
          Save
        </LoadingButton>
      </div>
    </div>
  );
}

function DeductionInput({ label, value, onChange }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs text-white/40">{label}</span>
      <input
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        placeholder="0"
        className="input-glass text-sm"
      />
    </label>
  );
}

function StaffDetailSheet({ staffMember, onClose, onUpdate, onRemove }) {
  const [salary, setSalary] = useState(String(staffMember.salary));
  const [deductions, setDeductions] = useState({
    pension: String(staffMember.deductions?.pension || 0),
    tax: String(staffMember.deductions?.tax || 0),
    loan: String(staffMember.deductions?.loan || 0),
    custom: String(staffMember.deductions?.custom || 0),
  });
  const [confirmRemove, setConfirmRemove] = useState(false);

  const handleSaveChanges = () => {
    onUpdate({
      salary: Number(salary) || 0,
      deductions: {
        pension: Number(deductions.pension) || 0,
        tax: Number(deductions.tax) || 0,
        loan: Number(deductions.loan) || 0,
        custom: Number(deductions.custom) || 0,
      },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className="relative w-full max-w-[430px] rounded-t-3xl p-5 animate-fade-in flex flex-col gap-4"
        style={{
          background: "rgba(13, 43, 85, 0.97)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(255,255,255,0.12)",
          maxHeight: "85vh",
          overflowY: "auto",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold to-[#E8B84B] text-navy flex items-center justify-center font-bold shrink-0">
            {initials(staffMember.fullName)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white">{staffMember.fullName}</p>
            <p className="text-xs text-subtext-dark">{staffMember.role} · {staffMember.phone}</p>
            <p className="text-[11px] text-white/35">Started {formatShortDate(staffMember.startDate)}</p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Status</span>
          <div className="flex gap-2">
            {Object.entries(STATUS_STYLES).map(([key, s]) => (
              <button
                key={key}
                onClick={() => onUpdate({ status: key })}
                className="flex-1 py-2 rounded-full text-xs font-semibold border"
                style={
                  staffMember.status === key
                    ? { background: s.bg, color: s.color, borderColor: s.color }
                    : { background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.6)", borderColor: "rgba(255,255,255,0.15)" }
                }
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-subtext-dark">Salary Amount (₦)</span>
          <input
            inputMode="numeric"
            value={salary}
            onChange={(e) => setSalary(e.target.value.replace(/\D/g, ""))}
            className="input-glass text-sm"
          />
        </label>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-subtext-dark">Deductions</span>
          <div className="grid grid-cols-2 gap-2">
            <DeductionInput label="Pension" value={deductions.pension} onChange={(v) => setDeductions((d) => ({ ...d, pension: v }))} />
            <DeductionInput label="Tax" value={deductions.tax} onChange={(v) => setDeductions((d) => ({ ...d, tax: v }))} />
            <DeductionInput label="Loan" value={deductions.loan} onChange={(v) => setDeductions((d) => ({ ...d, loan: v }))} />
            <DeductionInput label="Custom" value={deductions.custom} onChange={(v) => setDeductions((d) => ({ ...d, custom: v }))} />
          </div>
        </div>

        <button onClick={handleSaveChanges} className="w-full btn-primary">
          Save Changes
        </button>

        <button onClick={() => setConfirmRemove(true)} className="w-full py-3 text-sm font-semibold text-red-400">
          Remove from payroll
        </button>
      </div>

      <ConfirmSheet
        open={confirmRemove}
        title="Remove from payroll?"
        description={`${staffMember.fullName} will stop receiving payroll payments from this business until re-added.`}
        confirmLabel="Remove"
        danger
        onConfirm={onRemove}
        onCancel={() => setConfirmRemove(false)}
      />
    </div>
  );
}

function initials(name) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase() : parts[0].slice(0, 2).toUpperCase();
}
