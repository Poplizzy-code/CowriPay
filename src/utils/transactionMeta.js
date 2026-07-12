export const TRANSACTION_META = {
  send: { label: "Send", color: "#EF4444", bg: "#FEE2E2" },
  receive: { label: "Receive", color: "#10B981", bg: "#D1FAE5" },
  bills: { label: "Pay Bills", color: "#F97316", bg: "#FFEDD5" },
  bill_payment: { label: "Bill Payment", color: "#F97316", bg: "#FFEDD5" },
  airtime: { label: "Airtime", color: "#3B82F6", bg: "#DBEAFE" },
  data: { label: "Data", color: "#06B6D4", bg: "#CFFAFE" },
  wallet_funding: { label: "Wallet Funding", color: "#10B981", bg: "#D1FAE5" },
  business_funding: { label: "Wallet Funding", color: "#10B981", bg: "#D1FAE5" },
  withdrawal: { label: "Withdrawal", color: "#EF4444", bg: "#FEE2E2" },
  transfer_out: { label: "Transfer", color: "#EF4444", bg: "#FEE2E2" },
  transfer_in: { label: "Transfer", color: "#10B981", bg: "#D1FAE5" },
  savings: { label: "Savings", color: "#10B981", bg: "#D1FAE5" },
  investment: { label: "Investment", color: "#6366F1", bg: "#E0E7FF" },
  salary: { label: "Salary", color: "#10B981", bg: "#D1FAE5" },
  payroll: { label: "Payroll", color: "#EF4444", bg: "#FEE2E2" },
  business_transfer: { label: "Business Transfer", color: "#EF4444", bg: "#FEE2E2" },
  ajo_insurance: { label: "Ajo Insurance", color: "#8B5CF6", bg: "#EDE9FE" },
  ajo_contribution: { label: "Ajo Contribution", color: "#8B5CF6", bg: "#EDE9FE" },
  ajo_payout: { label: "Ajo Payout", color: "#10B981", bg: "#D1FAE5" },
  ajo_default_repayment: { label: "Ajo Default Repayment", color: "#F97316", bg: "#FFEDD5" },
  other: { label: "Transaction", color: "#0D2B55", bg: "#E5E9F0" },
};

export function getTransactionMeta(category) {
  return TRANSACTION_META[category] || TRANSACTION_META.other;
}

const TYPE_BADGES = {
  transfer_out: "Transfer Sent",
  transfer_in: "Transfer Received",
  send: "Transfer Sent",
  receive: "Transfer Received",
  bill_payment: "Bill Payment",
  bills: "Bill Payment",
  airtime: "Airtime Purchase",
  data: "Data Purchase",
  wallet_funding: "Wallet Funding",
  business_funding: "Wallet Funding",
  withdrawal: "Withdrawal",
  investment: "Investment",
  salary: "Salary Credit",
  payroll: "Payroll",
  business_transfer: "Business Transfer",
  ajo_insurance: "Ajo Insurance Deposit",
  ajo_contribution: "Ajo Contribution",
  ajo_payout: "Ajo Payout",
  ajo_default_repayment: "Ajo Default Repayment",
};

export function getTransactionTypeBadge(tx) {
  if (tx.category === "savings") {
    return tx.type === "credit" ? "Savings Withdrawal" : "Savings Deposit";
  }
  return TYPE_BADGES[tx.category] || (tx.type === "credit" ? "Money In" : "Money Out");
}
