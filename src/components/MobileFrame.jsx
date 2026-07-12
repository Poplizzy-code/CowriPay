import { useTheme } from "../context/ThemeContext.jsx";

export default function MobileFrame({ children }) {
  const { darkMode } = useTheme();

  return (
    <div className="min-h-screen bg-black flex justify-center">
      <div
        className={`w-full max-w-[430px] min-h-screen flex flex-col relative sm:shadow-2xl ${
          darkMode ? "theme-dark app-gradient-bg-dark" : "app-gradient-bg"
        }`}
      >
        {children}
        <p
          className="fixed bottom-1 left-1/2 -translate-x-1/2 text-[10px] italic pointer-events-none z-20 whitespace-nowrap"
          style={{ color: "rgba(255,255,255,0.2)" }}
        >
          CowriPay Demo · Pending CBN Licensing
        </p>
      </div>
    </div>
  );
}
