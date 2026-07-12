import { useId } from "react";

export default function CowrieShellIcon({ size = 20, className = "", style }) {
  const gradId = useId();

  return (
    <svg
      width={size}
      height={size * 0.62}
      viewBox="0 0 32 20"
      className={className}
      style={style}
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%">
          <stop offset="0%" stopColor="#F8E7B8" />
          <stop offset="55%" stopColor="#C9922B" />
          <stop offset="100%" stopColor="#7A5514" />
        </radialGradient>
      </defs>
      <ellipse cx="16" cy="10" rx="15" ry="9.4" fill={`url(#${gradId})`} />
      <ellipse cx="16" cy="10" rx="15" ry="9.4" fill="none" stroke="#6B4610" strokeWidth="0.6" opacity="0.5" />
      <line x1="4" y1="10" x2="28" y2="10" stroke="#5C3D0E" strokeWidth="1.1" strokeLinecap="round" />
      {[6, 10, 14, 18, 22, 26].map((x, i) => (
        <line key={i} x1={x} y1="7.6" x2={x} y2="12.4" stroke="#5C3D0E" strokeWidth="0.7" strokeLinecap="round" />
      ))}
    </svg>
  );
}
