import { getTransactionMeta } from "../utils/transactionMeta.js";

const GLYPHS = {
  send: (
    <path d="M7 17L17 7M17 7H9M17 7V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  receive: (
    <path d="M17 7L7 17M7 17H15M7 17V9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  bills: (
    <path
      d="M7 3H17V21L14.5 19.5L12 21L9.5 19.5L7 21V3Z M9 8H15 M9 12H15"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  airtime: (
    <path
      d="M6 4H14L15 8L12.5 9.5C13.2 11.2 14.5 12.5 16 13.2L17.5 11L21 12V16C21 17.1 20.1 18 19 18C11.3 18 5 11.7 5 4"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  data: (
    <>
      <path d="M4 9C9 4.5 15 4.5 20 9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      <path d="M7 13C10.3 10 13.7 10 17 13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      <circle cx="12" cy="17.5" r="1.6" fill="currentColor" />
    </>
  ),
  wallet_funding: (
    <path d="M12 19V5M12 5L6 11M12 5L18 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  withdrawal: (
    <path d="M12 5V19M12 19L6 13M12 19L18 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  transfer_out: (
    <path d="M7 17L17 7M17 7H9M17 7V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  transfer_in: (
    <path d="M17 7L7 17M7 17H15M7 17V9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  savings: (
    <path d="M6 3V21M6 4H16L13 8L16 12H6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  ),
  investment: (
    <path
      d="M4 17L10 11L14 15L20 7M14 7H20V13"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  other: (
    <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  ),
  salary: (
    <path d="M12 19V5M12 5L6 11M12 5L18 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  payroll: (
    <>
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.7" fill="none" />
      <path d="M3 20C3 16.5 5.7 14 9 14C12.3 14 15 16.5 15 20" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      <path d="M16 8H21M18.5 5.5V10.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  ajo_insurance: (
    <path
      d="M12 3L19 6V11C19 15.4 16 19.3 12 21C8 19.3 5 15.4 5 11V6L12 3Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  ajo_contribution: (
    <>
      <circle cx="8" cy="9" r="2.6" stroke="currentColor" strokeWidth="1.6" fill="none" />
      <circle cx="16" cy="9" r="2.6" stroke="currentColor" strokeWidth="1.6" fill="none" />
      <path d="M3 19C3 15.8 5.2 13.5 8 13.5C10.8 13.5 13 15.8 13 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M13 19C13 15.8 15.2 13.5 18 13.5C19 13.5 19.9 13.8 20.6 14.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </>
  ),
  ajo_payout: (
    <path d="M17 7L7 17M7 17H15M7 17V9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  ajo_default_repayment: (
    <path d="M7 17L17 7M17 7H9M17 7V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
};

GLYPHS.bill_payment = GLYPHS.bills;
GLYPHS.business_transfer = GLYPHS.send;

export default function TransactionIcon({ category, size = 40 }) {
  const meta = getTransactionMeta(category);
  const glyph = GLYPHS[category] || GLYPHS.other;

  return (
    <div
      className="flex items-center justify-center rounded-full shrink-0"
      style={{ width: size, height: size, background: meta.bg, color: meta.color }}
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none">
        {glyph}
      </svg>
    </div>
  );
}
