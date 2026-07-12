import { NavLink } from "react-router-dom";

const TABS = [
  {
    to: "/dashboard",
    label: "Home",
    icon: (
      <path
        d="M4 11L12 4L20 11V19C20 19.55 19.55 20 19 20H15V14H9V20H5C4.45 20 4 19.55 4 19V11Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="none"
      />
    ),
  },
  {
    to: "/payments",
    label: "Payments",
    icon: (
      <>
        <rect x="3.5" y="6" width="17" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" fill="none" />
        <path d="M3.5 10H20.5" stroke="currentColor" strokeWidth="1.8" />
      </>
    ),
  },
  {
    to: "/save-invest",
    label: "Save & Invest",
    icon: (
      <>
        <path
          d="M5 12C5 8 8 5.5 12 5.5C15 5.5 17.5 7 18.5 9.5H20C20.55 9.5 21 9.95 21 10.5V13.5C21 14.05 20.55 14.5 20 14.5H19L18 17H15L14.5 15.5H10L9.5 17H7L6 14C5.3 13.4 5 12.7 5 12Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="15.5" cy="10" r="0.9" fill="currentColor" />
      </>
    ),
  },
  {
    to: "/ai-coach",
    label: "AI Coach",
    icon: (
      <path
        d="M12 3L13.6 8.4L19 10L13.6 11.6L12 17L10.4 11.6L5 10L10.4 8.4L12 3Z M18 15L18.7 17.3L21 18L18.7 18.7L18 21L17.3 18.7L15 18L17.3 17.3L18 15Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill="none"
      />
    ),
  },
  {
    to: "/profile",
    label: "Profile",
    icon: (
      <>
        <circle cx="12" cy="8.5" r="3.2" stroke="currentColor" strokeWidth="1.8" fill="none" />
        <path d="M5 20C5 16.5 8 14.5 12 14.5C16 14.5 19 16.5 19 20" stroke="currentColor" strokeWidth="1.8" fill="none" />
      </>
    ),
  },
];

export default function BottomNav() {
  return (
    <nav className="sticky bottom-0 nav-glass flex justify-between px-1 py-2 z-30">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center gap-1 py-1 ${
              isActive ? "text-gold" : "text-white/40"
            }`
          }
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            {tab.icon}
          </svg>
          <span className="text-[10px] font-medium leading-none text-center">{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
