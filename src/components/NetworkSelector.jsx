import { NETWORKS } from "../utils/billData.js";

export default function NetworkSelector({ value, onChange }) {
  return (
    <div className="flex gap-2 px-5 pt-4">
      {NETWORKS.map((network) => {
        const active = network.id === value;
        return (
          <button
            key={network.id}
            onClick={() => onChange(network.id)}
            className={`flex-1 flex flex-col items-center gap-1.5 py-2 rounded-xl ${
              active ? "bg-white/10" : ""
            }`}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-extrabold"
              style={{
                background: network.color,
                color: network.textColor,
                boxShadow: active ? "0 0 0 2px #C9922B" : "none",
              }}
            >
              {network.label.slice(0, 2).toUpperCase()}
            </div>
            <span className={`text-[11px] font-medium ${active ? "text-white" : "text-subtext-dark"}`}>
              {network.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
