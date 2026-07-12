const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"];

export default function AmountKeypad({ onDigit, onDecimal, onDelete }) {
  const handlePress = (key) => {
    if (key === "del") onDelete();
    else if (key === ".") onDecimal();
    else onDigit(key);
  };

  return (
    <div className="grid grid-cols-3 gap-2 w-full">
      {KEYS.map((key) => (
        <button
          key={key}
          onClick={() => handlePress(key)}
          className="h-16 rounded-2xl icon-circle-glass text-2xl font-semibold text-white flex items-center justify-center"
        >
          {key === "del" ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M21 4H8L2 12L8 20H21C21.5523 20 22 19.5523 22 19V5C22 4.44772 21.5523 4 21 4Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M13.5 9.5L18 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M18 9.5L13.5 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            key
          )}
        </button>
      ))}
    </div>
  );
}
