import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import PinEntry from "../components/PinEntry.jsx";
import { formatCurrency, formatShortDate } from "../utils/format.js";
import {
  getNow,
  daysUntil,
  computeEscrow,
  getCreditScoreTier,
  getTestDateOverride,
  setTestDateOverride,
  clearTestDateOverride,
} from "../utils/ajoEngine.js";

function initials(name) {
  const parts = (name || "?").trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase() : parts[0].slice(0, 2).toUpperCase();
}

function generateAjoHistoryPdf(group, userName) {
  const doc = new jsPDF({ unit: "pt", format: [320, 520] });
  doc.setFillColor(13, 43, 85);
  doc.rect(0, 0, 320, 60, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("CowriPay Ajo", 160, 28, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`${group.emoji} ${group.name}`, 160, 46, { align: "center" });

  let y = 90;
  doc.setTextColor(31, 41, 55);
  doc.setFontSize(10);
  doc.text(`Member: ${userName}`, 30, y);
  y += 25;

  Object.entries(group.cycleRecords).forEach(([cycle, records]) => {
    const record = Object.values(records).find((r) => r);
    doc.setFontSize(9);
    doc.setTextColor(137, 135, 129);
    doc.text(`Cycle ${cycle}`, 30, y);
    doc.setTextColor(31, 41, 55);
    doc.text(record?.status?.toUpperCase() || "-", 290, y, { align: "right" });
    y += 20;
  });

  doc.setFontSize(8);
  doc.setTextColor(160, 160, 160);
  doc.text("CowriPay Demo — Pending CBN Licensing", 160, 495, { align: "center" });
  doc.save(`CowriPay-Ajo-${group.id}.pdf`);
}

export default function AjoGroupDashboard() {
  const { currentUser, allUsers, ajoGroups, checkAndRunAutoDebit, collectPot, payOffAjoDefault } = useApp();
  const { showToast } = useToast();
  const { groupId } = useParams();
  const navigate = useNavigate();

  const group = ajoGroups.find((g) => g.id === groupId);
  const [showCollectConfirm, setShowCollectConfirm] = useState(false);
  const [pinStage, setPinStage] = useState(false);
  const [pinError, setPinError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [testDate, setTestDate] = useState(() => getTestDateOverride() || "");

  useEffect(() => {
    if (group) checkAndRunAutoDebit(group.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  useEffect(() => {
    if (currentUser && !group) {
      navigate("/save-invest", { replace: true });
    }
  }, [currentUser, group, navigate]);

  if (!currentUser || !group) return null;

  const isAdmin = group.adminUserId === currentUser.id;
  const myMember = group.members.find((m) => m.userId === currentUser.id);
  const isMyTurn = myMember && myMember.collectionPosition === group.currentCycle && !myMember.hasCollected;
  const cycleRecords = group.cycleRecords[group.currentCycle] || {};
  const myCycleStatus = cycleRecords[currentUser.id]?.status;
  const daysToNext = daysUntil(group.nextContributionDate);
  const { escrowAmount, netPayout } = computeEscrow(group);

  const handleApplyTestDate = () => {
    if (!testDate) {
      clearTestDateOverride();
      showToast("Test date override cleared — using real date.");
    } else {
      setTestDateOverride(testDate);
      showToast(`Test date set to ${testDate}.`);
    }
    checkAndRunAutoDebit(group.id);
  };

  const handleCollectConfirm = () => setShowCollectConfirm(true);

  const handlePinComplete = (pin) => {
    if (pin !== currentUser.pin) {
      setPinError("Incorrect PIN");
      setAttempt((a) => a + 1);
      return;
    }
    const result = collectPot(group.id, currentUser.id);
    if (!result.success) {
      setPinError(result.error);
      setAttempt((a) => a + 1);
      return;
    }
    showToast(`${formatCurrency(result.netPayout)} collected!`);
    setPinStage(false);
    setShowCollectConfirm(false);
  };

  const handlePayOffDefault = () => {
    const result = payOffAjoDefault(group.id, currentUser.id);
    if (!result.success) {
      showToast(result.error, "error");
      return;
    }
    showToast("Default cleared — your Ajo credit score has improved.");
  };

  if (pinStage) {
    return (
      <div className="flex-1 flex flex-col">
        <ScreenHeader title="Confirm Collection" onBack={() => setPinStage(false)} />
        <PinEntry
          resetKey={attempt}
          title="Enter PIN to confirm"
          subtitle={`Collect ${formatCurrency(netPayout)} from ${group.name}`}
          error={pinError}
          onComplete={handlePinComplete}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title={`${group.emoji} ${group.name}`} />

      <div className="flex-1 overflow-y-auto px-4 pb-8 flex flex-col gap-4 no-scrollbar">
        <div className="glass-balance-card p-4 flex flex-col gap-3">
          <div className="flex justify-between">
            <div>
              <p className="text-label-caps">Contribution</p>
              <p className="text-lg font-bold text-white">
                {formatCurrency(group.contributionAmount)} / {group.frequency.toLowerCase()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-label-caps">Cycle</p>
              <p className="text-lg font-bold text-white">
                {group.currentCycle} of {group.members.length}
              </p>
            </div>
          </div>
          <div className="flex justify-between text-xs text-white/60">
            <span>Next contribution: {formatShortDate(group.nextContributionDate)}</span>
            <span>{daysToNext >= 0 ? `${daysToNext} day${daysToNext === 1 ? "" : "s"} away` : "Overdue"}</span>
          </div>
          {myMember && <p className="text-xs text-white/60">Your collection position: #{myMember.collectionPosition}</p>}
        </div>

        {daysToNext <= 3 && daysToNext >= 0 && myCycleStatus !== "paid" && (
          <div className="glass-card p-3.5 border border-gold/40">
            <p className="text-xs text-gold">
              Ajo contribution of {formatCurrency(group.contributionAmount)} due in {daysToNext} day
              {daysToNext === 1 ? "" : "s"}.
            </p>
          </div>
        )}
        {myCycleStatus === "missed" && (
          <div className="glass-card p-3.5 border border-red-400/40">
            <p className="text-xs text-red-300">
              Insufficient balance for Ajo contribution. Fund your wallet to avoid penalty.
            </p>
          </div>
        )}
        {myMember?.status === "defaulted" && (
          <div className="glass-card p-4 border border-red-400/40 flex flex-col gap-2">
            <p className="text-sm text-red-300">
              You've missed 2+ consecutive contributions and are flagged in default.
              {currentUser.employerVerified?.verified
                ? " CowriPay will attempt auto-debit from your next salary payment."
                : ""}{" "}
              The insurance pool has covered this cycle for the group. You cannot join new Ajo groups until this is
              cleared.
            </p>
            <button onClick={handlePayOffDefault} className="btn-primary py-2.5 text-sm">
              Pay Off Default ({formatCurrency(group.contributionAmount)})
            </button>
          </div>
        )}

        {isMyTurn && (
          <div className="glass-card p-4 border border-gold/40 flex flex-col gap-2">
            <p className="text-sm text-white font-semibold">It's your turn to collect! 🎉</p>
            <p className="text-xs text-subtext-dark">
              Your remaining {computeEscrow(group).remainingCycles} contribution
              {computeEscrow(group).remainingCycles === 1 ? "" : "s"} ({formatCurrency(escrowAmount)} total) will be
              moved to escrow before you receive your collection.
            </p>
            {!showCollectConfirm ? (
              <button onClick={handleCollectConfirm} className="btn-primary py-2.5 text-sm">
                Collect My Payout
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="text-xs text-body-dark">You'll receive {formatCurrency(netPayout)} after escrow.</p>
                <button onClick={() => setPinStage(true)} className="btn-primary py-2.5 text-sm">
                  Confirm Collection
                </button>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>Members</p>
          <div className="grid grid-cols-3 gap-2">
            {group.members.map((m) => {
              const user = allUsers.find((u) => u.id === m.userId);
              const record = cycleRecords[m.userId];
              const isMe = m.userId === currentUser.id;
              const tier = getCreditScoreTier(user?.ajoCreditScore ?? 100);
              return (
                <div
                  key={m.userId}
                  className={`glass-card p-3 flex flex-col items-center gap-1 text-center ${isMe ? "border border-gold" : ""}`}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold to-[#E8B84B] text-navy flex items-center justify-center font-bold text-xs">
                    {initials(user?.fullName)}
                  </div>
                  <p className="text-[11px] font-medium text-white truncate max-w-full">{user?.fullName?.split(" ")[0]}</p>
                  <StatusIcon status={record?.status} />
                  {isAdmin && (
                    <span className="text-[9px]" style={{ color: tier.color }}>
                      Score: {user?.ajoCreditScore ?? 100}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>Collection Queue</p>
          <div className="flex flex-col gap-2">
            {[...group.members]
              .sort((a, b) => a.collectionPosition - b.collectionPosition)
              .map((m) => {
                const user = allUsers.find((u) => u.id === m.userId);
                const isCurrent = m.collectionPosition === group.currentCycle;
                return (
                  <div
                    key={m.userId}
                    className={`glass-card p-3 flex items-center justify-between ${isCurrent ? "border border-gold" : ""}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${isCurrent ? "text-gold" : "text-white/50"}`}>
                        #{m.collectionPosition}
                      </span>
                      <span className="text-sm text-white">{user?.fullName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {m.escrowHeld > 0 && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gold/20 text-gold">
                          In escrow: {formatCurrency(m.escrowHeld)}
                        </span>
                      )}
                      {m.hasCollected && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald/15 text-emerald">
                          Collected
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>Your Contribution History</p>
            <button
              onClick={() => generateAjoHistoryPdf(group, currentUser.fullName)}
              className="text-xs font-semibold text-gold"
            >
              Download PDF
            </button>
          </div>
          {Object.keys(group.cycleRecords).length === 0 ? (
            <p className="text-xs text-subtext-dark">No contributions recorded yet.</p>
          ) : (
            Object.entries(group.cycleRecords).map(([cycle, records]) => {
              const record = records[currentUser.id];
              if (!record) return null;
              return (
                <div key={cycle} className="glass-card p-3 flex items-center justify-between">
                  <span className="text-sm text-body-dark">Cycle {cycle}</span>
                  <StatusIcon status={record.status} showLabel />
                </div>
              );
            })
          )}
        </div>

        <details className="glass-card p-4">
          <summary className="text-xs font-semibold text-white/50 cursor-pointer">Test Mode (dev)</summary>
          <div className="flex flex-col gap-2 mt-3">
            <p className="text-[10px] text-white/35">
              Override "today" to simulate contribution due dates and auto-debit without waiting for real time to pass.
            </p>
            <input
              type="date"
              value={testDate}
              onChange={(e) => setTestDate(e.target.value)}
              className="input-glass text-sm"
            />
            <button onClick={handleApplyTestDate} className="btn-secondary py-2 text-xs">
              Apply Test Date &amp; Run Auto-Debit Check
            </button>
            <p className="text-[10px] text-white/35">Current effective date: {formatShortDate(getNow())}</p>
          </div>
        </details>
      </div>
    </div>
  );
}

function StatusIcon({ status, showLabel }) {
  if (status === "paid") {
    return (
      <span className="flex items-center gap-1 text-emerald text-xs">
        <span>✓</span>
        {showLabel && <span>Paid</span>}
      </span>
    );
  }
  if (status === "missed") {
    return (
      <span className="flex items-center gap-1 text-red-400 text-xs">
        <span>✕</span>
        {showLabel && <span>Missed</span>}
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-white/40 text-xs">
      <span>🕐</span>
      {showLabel && <span>Pending</span>}
    </span>
  );
}
