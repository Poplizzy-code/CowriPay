import { useNavigate } from "react-router-dom";

export default function ScreenHeader({ title, subtitle, onBack, step, totalSteps }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="text-white px-4 pt-5 pb-5">
      <div className="flex items-center gap-3">
        <button
          onClick={handleBack}
          aria-label="Go back"
          className="w-9 h-9 flex items-center justify-center rounded-full icon-circle-glass -ml-2"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 18L9 12L15 6"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <h1 className="font-semibold text-lg">{title}</h1>
      </div>
      {subtitle && <p className="text-white/50 text-xs mt-1 ml-12">{subtitle}</p>}

      {totalSteps && (
        <div className="flex gap-2 mt-4">
          {[...Array(totalSteps)].map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i < step ? "bg-gold" : "bg-white/20"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
