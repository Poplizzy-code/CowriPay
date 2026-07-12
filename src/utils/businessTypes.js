export const BUSINESS_TYPES = [
  { key: "sole_proprietorship", label: "Sole Proprietorship", shortLabel: "Sole Prop", emoji: "🏪" },
  { key: "partnership", label: "Partnership", shortLabel: "Partnership", emoji: "🤝" },
  { key: "llc", label: "Limited Liability Company", shortLabel: "LLC", emoji: "🏢" },
  { key: "religious", label: "Religious Organisation", shortLabel: "Religious", emoji: "🙏" },
  { key: "educational", label: "Educational Institution", shortLabel: "Educational", emoji: "🎓" },
  { key: "ngo", label: "NGO / Non-Profit", shortLabel: "NGO", emoji: "❤️" },
];

export function getBusinessType(key) {
  return BUSINESS_TYPES.find((t) => t.key === key) || BUSINESS_TYPES[2];
}

export const BUSINESS_CATEGORIES = [
  "Retail",
  "Education",
  "Healthcare",
  "Food & Beverage",
  "Technology",
  "Construction",
  "Agriculture",
  "Religious",
  "NGO",
  "Professional Services",
  "Other",
];
