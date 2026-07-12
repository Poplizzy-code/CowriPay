const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export default function NumberPad({ onDigit, onDelete, disabled }) {
  const handlePress = (key) => {
    if (disabled || key === "") return;
    if (key === "del") {
      onDelete();
    } else {
      onDigit(key);
    }
  };

  return (
    <div className="grid grid-cols-3 gap-3 w-full max-w-[280px] mx-auto">
      {KEYS.map((key, i) => {
        if (key === "") return <div key={i} />;
        if (key === "del") {
          return (
            <button
              key={i}
              onClick={() => handlePress(key)}
              disabled={disabled}
              aria-label="Delete"
              className="h-16 rounded-full flex items-center justify-center text-white/70"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 4H8L2 12L8 20H21C21.5523 20 22 19.5523 22 19V5C22 4.44772 21.5523 4 21 4Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M13.5 9.5L18 14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M18 9.5L13.5 14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          );
        }
        return (
          <button
            key={i}
            onClick={() => handlePress(key)}
            disabled={disabled}
            className="h-16 rounded-full icon-circle-glass text-xl font-semibold text-white"
          >
            {key}
          </button>
        );
      })}
    </div>
  );
}
