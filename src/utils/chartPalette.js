// Palette validated with the dataviz skill's six categorical checks
// (lightness band, chroma floor, all-pairs CVD separation, contrast) — brand
// navy/gold/emerald were adjusted for chart-mark legibility; true gray fails
// the chroma floor by definition, so "Other" uses a muted terracotta instead.
export const CHART_CATEGORIES = [
  { key: "transfers", label: "Transfers", color: "#3B5FA0", match: ["transfer_out", "send"] },
  { key: "bills", label: "Bills", color: "#C9922B", match: ["bill_payment", "bills"] },
  { key: "airtimeData", label: "Airtime/Data", color: "#10B981", match: ["airtime", "data"] },
  { key: "savings", label: "Savings", color: "#8B5CF6", match: ["savings", "investment"] },
  { key: "other", label: "Other", color: "#B0673E", match: [] },
];

export function bucketForCategory(category) {
  return (
    CHART_CATEGORIES.find((bucket) => bucket.match.includes(category)) ||
    CHART_CATEGORIES[CHART_CATEGORIES.length - 1]
  );
}
