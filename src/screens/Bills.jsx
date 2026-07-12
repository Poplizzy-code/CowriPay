import { useNavigate } from "react-router-dom";
import ScreenHeader from "../components/ScreenHeader.jsx";

const CATEGORIES = [
  { label: "Electricity", emoji: "⚡", to: "/bills/electricity" },
  { label: "Cable TV", emoji: "📺", to: "/bills/cable-tv" },
  { label: "Water", emoji: "💧", to: "/bills/water" },
  { label: "Internet", emoji: "🌐", to: "/bills/internet" },
  { label: "School Fees", emoji: "🎓", to: "/bills/school-fees" },
  { label: "Betting", emoji: "🎯", to: "/bills/betting" },
];

export default function Bills() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Pay Bills" />
      <div className="grid grid-cols-2 gap-3 p-5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.label}
            onClick={() => navigate(cat.to)}
            className="glass-card card-hover p-5 flex flex-col items-center gap-2"
          >
            <span className="text-3xl">{cat.emoji}</span>
            <span className="text-sm font-medium text-white">{cat.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
