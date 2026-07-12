export default function CowrieLogo({ size = 72 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="50" cy="50" rx="46" ry="34" fill="#C9922B" />
      <ellipse cx="50" cy="50" rx="46" ry="34" fill="url(#cowrieShine)" />
      <path
        d="M50 22C58 22 64 34 64 50C64 66 58 78 50 78C42 78 36 66 36 50C36 34 42 22 50 22Z"
        fill="#8A6318"
      />
      <path d="M50 26V74" stroke="#F4F6FA" strokeWidth="2" strokeLinecap="round" />
      {[...Array(9)].map((_, i) => {
        const y = 30 + i * 5.5;
        return (
          <path
            key={i}
            d={`M46 ${y} Q50 ${y + 2.5} 54 ${y}`}
            stroke="#F4F6FA"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
        );
      })}
      <defs>
        <radialGradient id="cowrieShine" cx="0.3" cy="0.25" r="0.7">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
