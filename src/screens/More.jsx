import { useNavigate } from "react-router-dom";
import ScreenHeader from "../components/ScreenHeader.jsx";

const ITEMS = [
  { label: "Financial Overview", emoji: "📊", to: "/finance-overview" },
  { label: "Expense Analysis", emoji: "📈", to: "/analysis" },
  { label: "Own CowriPay", emoji: "🐚", to: "/invest-in-cowripay" },
  { label: "Notifications", emoji: "🔔", to: "/notifications" },
];

export default function More() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="More" />
      <div className="flex flex-col gap-2 p-4">
        {ITEMS.map((item) => (
          <button
            key={item.label}
            onClick={() => navigate(item.to)}
            className="glass-card card-hover flex items-center gap-3 px-4 py-3.5 text-left"
          >
            <span className="text-xl">{item.emoji}</span>
            <span className="font-medium text-white">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
