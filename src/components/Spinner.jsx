export default function Spinner({ size = 20, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className="animate-spin"
      style={{ animationDuration: "0.7s" }}
    >
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2.5" opacity="0.25" />
      <path d="M21 12A9 9 0 0 0 12 3" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
