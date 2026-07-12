import { getHealthScoreTier } from "../utils/healthScore.js";

export default function HealthScoreRing({ score, size = 56 }) {
  const tier = getHealthScoreTier(score);
  const strokeWidth = Math.max(3, size * 0.07);
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={tier.color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-white font-bold" style={{ fontSize: size * 0.32 }}>
          {score}
        </span>
      </div>
      {tier.sparkle && (
        <span className="absolute -top-1 -right-1 text-xs" aria-hidden="true">
          ✨
        </span>
      )}
    </div>
  );
}
