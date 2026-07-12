const TEST_DATE_KEY = "cowripay_test_date_override";

export function getNow() {
  const override = localStorage.getItem(TEST_DATE_KEY);
  return override ? new Date(override) : new Date();
}

export function getTestDateOverride() {
  return localStorage.getItem(TEST_DATE_KEY);
}

export function setTestDateOverride(dateString) {
  localStorage.setItem(TEST_DATE_KEY, dateString);
}

export function clearTestDateOverride() {
  localStorage.removeItem(TEST_DATE_KEY);
}

export function generateAjoCode(existingCodes) {
  let code;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (existingCodes.includes(code));
  return code;
}

export function computeNextDate(currentDate, frequency) {
  const d = new Date(currentDate);
  if (frequency === "Weekly") d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString();
}

export function daysUntil(dateString) {
  const target = new Date(dateString);
  const now = getNow();
  const diffMs = target.setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0);
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function assignInitialPosition(group) {
  const taken = group.members.map((m) => m.collectionPosition);
  for (let i = 1; i <= group.maxMembers; i++) {
    if (!taken.includes(i)) {
      if (group.collectionOrderMethod === "random") {
        const open = [];
        for (let j = 1; j <= group.maxMembers; j++) {
          if (!taken.includes(j)) open.push(j);
        }
        return open[Math.floor(Math.random() * open.length)];
      }
      return i;
    }
  }
  return group.members.length + 1;
}

export function resortPositionsByBidding(members) {
  const sorted = [...members].sort((a, b) => {
    const bidDiff = (b.bidAmount || 0) - (a.bidAmount || 0);
    if (bidDiff !== 0) return bidDiff;
    return new Date(a.joinedAt) - new Date(b.joinedAt);
  });
  return sorted.map((m, i) => ({ ...m, collectionPosition: i + 1 }));
}

export function computeEscrow(group) {
  const totalMembers = group.members.length;
  const grossPot = group.contributionAmount * totalMembers;
  const remainingCycles = Math.max(0, totalMembers - group.currentCycle);
  const escrowAmount = Math.min(grossPot, remainingCycles * group.contributionAmount);
  const netPayout = grossPot - escrowAmount;
  return { grossPot, escrowAmount, netPayout, remainingCycles };
}

export function getCreditScoreTier(score) {
  if (score >= 91) return { label: "Excellent", color: "#10B981" };
  if (score >= 71) return { label: "Good", color: "#10B981" };
  if (score >= 41) return { label: "Fair", color: "#C9922B" };
  return { label: "At Risk", color: "#EF4444" };
}

export const COLLECTION_ORDER_METHODS = [
  { key: "random", label: "Random draw", description: "CowriPay assigns randomly" },
  { key: "fifo", label: "First come first served", description: "Earliest joiners collect first" },
  { key: "admin", label: "Admin decides", description: "Group admin sets the order" },
  { key: "bidding", label: "Bidding", description: "Highest interest bid gets first position" },
];
