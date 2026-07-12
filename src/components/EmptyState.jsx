const ILLUSTRATIONS = {
  transactions: (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
      <path
        d="M7 3H17V21L14.5 19.5L12 21L9.5 19.5L7 21V3Z"
        stroke="#ffffff"
        strokeOpacity="0.4"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M9 8H15M9 12H15" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  savings: (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 13C4 9.5 7.2 7 11 7C11.6 7 12.2 7.06 12.7 7.17C13.2 6.2 14.3 5.5 15.6 5.5C16 5.5 16.4 5.57 16.7 5.7L16.2 7.4C17.9 8.3 19 9.9 19 13C19 13 19.5 13.1 19.5 14.5C19.5 15.9 19 16 19 16L18 16.3V18.5C18 19.05 17.55 19.5 17 19.5H15.5C14.95 19.5 14.5 19.05 14.5 18.5V17.5H9V18.5C9 19.05 8.55 19.5 8 19.5H6.5C5.95 19.5 5.5 19.05 5.5 18.5V16.2C4.6 15.5 4 14.4 4 13Z"
        stroke="#ffffff"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="15.3" cy="11.3" r="0.9" fill="#ffffff" fillOpacity="0.4" />
    </svg>
  ),
  ajo: (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
      <circle cx="8" cy="8" r="3" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.6" fill="none" />
      <circle cx="16" cy="8" r="3" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.6" fill="none" />
      <path
        d="M2.5 20C2.5 16.4 5 13.5 8 13.5C11 13.5 13.5 16.4 13.5 20"
        stroke="#ffffff"
        strokeOpacity="0.4"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M13.5 20C13.5 16.4 16 13.5 16 13.5C19 13.5 21.5 16.4 21.5 20"
        stroke="#ffffff"
        strokeOpacity="0.4"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  ),
};

export default function EmptyState({ type = "transactions", title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
      <div className="w-20 h-20 rounded-full icon-circle-glass flex items-center justify-center">
        {ILLUSTRATIONS[type] || ILLUSTRATIONS.transactions}
      </div>
      <p className="text-sm font-medium text-body-dark">{title}</p>
      {subtitle && <p className="text-xs text-subtext-dark -mt-1">{subtitle}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
