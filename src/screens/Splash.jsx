import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import CowrieLogo from "../components/CowrieLogo.jsx";
import CowrieShellIcon from "../components/CowrieShellIcon.jsx";

const SLIDE_COUNT = 4;
const AUTO_ADVANCE_MS = 4000;
const SERIF = "Cambria, Georgia, 'Times New Roman', serif";

const CAN_DO = [
  "Register with your real details",
  "Send and receive money between demo users",
  "Pay bills, buy airtime, save and invest",
  "Chat with your personal AI Money Coach",
  "Experience the full CowriPay vision",
];

const TO_KNOW = [
  "No real money moves in this demo",
  "BVN verification not active",
  "External bank transfers not live",
  "Full launch pending CBN licensing",
];

export default function Splash() {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const [phase, setPhase] = useState("slides"); // "slides" | "auth"
  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (currentUser) navigate("/dashboard", { replace: true });
  }, [currentUser, navigate]);

  const goToSlide = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(SLIDE_COUNT - 1, index));
      // Slide 1 is gated — only the explicit button may leave it.
      if (activeSlide === 0 && clamped !== 0) return;
      setActiveSlide(clamped);
    },
    [activeSlide]
  );

  const advancePastGate = useCallback(() => setActiveSlide(1), []);

  // Auto-advance every 4s once past the gated first slide.
  useEffect(() => {
    if (phase !== "slides" || activeSlide === 0) return undefined;
    const timer = setTimeout(() => {
      if (activeSlide < SLIDE_COUNT - 1) {
        setActiveSlide((s) => s + 1);
      } else {
        setPhase("auth");
      }
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [phase, activeSlide]);

  // Keyboard arrow support (desktop).
  useEffect(() => {
    if (phase !== "slides") return undefined;
    const handleKey = (e) => {
      if (e.key === "ArrowRight") goToSlide(activeSlide + 1);
      if (e.key === "ArrowLeft") goToSlide(activeSlide - 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [phase, activeSlide, goToSlide]);

  const handleTouchStart = (e) => {
    if (activeSlide === 0) return;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      goToSlide(activeSlide + (delta < 0 ? 1 : -1));
    }
    touchStartX.current = null;
  };

  if (currentUser) return null;

  if (phase === "auth") {
    return <AuthChoice onSignUp={() => navigate("/register")} onSignIn={() => navigate("/login")} />;
  }

  return (
    <div
      className="flex-1 flex flex-col relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {activeSlide > 0 && (
        <button
          onClick={() => setPhase("auth")}
          className="absolute top-4 right-4 z-20 text-xs font-semibold text-white/70 bg-black/20 rounded-full px-3 py-1.5 backdrop-blur"
        >
          Skip
        </button>
      )}

      <div key={activeSlide} className="flex-1 flex flex-col animate-fade-in">
        {activeSlide === 0 && <SlideDemoWarning onContinue={advancePastGate} />}
        {activeSlide === 1 && <SlideTrust />}
        {activeSlide === 2 && <SlideWealth />}
        {activeSlide === 3 && <SlideOwnership />}
      </div>

      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {[0, 1, 2, 3].map((i) => (
          <button
            key={i}
            onClick={() => goToSlide(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`rounded-full transition-all ${
              activeSlide === i ? "w-3 h-3 bg-white" : "w-2 h-2 bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function SlideDemoWarning({ onContinue }) {
  return (
    <div
      className="w-full h-full flex flex-col items-center px-5 pt-6 pb-5 overflow-y-auto no-scrollbar"
      style={{ background: "#0D2B55" }}
    >
      <div className="relative overflow-hidden bg-gold/15 border border-gold/40 rounded-full px-4 py-1.5 shrink-0">
        <span className="text-gold text-[11px] font-bold tracking-wide relative z-10">DEMO PREVIEW</span>
        <div className="shimmer-sweep" />
      </div>

      <div className="flex flex-col items-center gap-1.5 mt-4 shrink-0">
        <CowrieLogo size={48} />
        <p className="text-white font-extrabold text-base tracking-wide">CowriPay</p>
      </div>

      <h1
        className="text-white text-center text-xl font-bold mt-4 leading-snug shrink-0"
        style={{ fontFamily: SERIF }}
      >
        Welcome to CowriPay Preview
      </h1>

      <div className="grid grid-cols-2 gap-3 mt-5 w-full shrink-0">
        <div className="flex flex-col gap-2">
          {CAN_DO.map((item, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <span className="text-emerald text-xs font-bold shrink-0 mt-[1px]">✓</span>
              <span className="text-white/80 text-[10.5px] leading-snug">{item}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {TO_KNOW.map((item, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <span className="text-gold text-xs font-bold shrink-0 mt-[1px]">✗</span>
              <span className="text-white/80 text-[10.5px] leading-snug">{item}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-white/40 text-[10px] italic text-center mt-5 px-2 shrink-0">
        CowriPay is pending CBN Mobile Money Operator licensing. This demo represents the product
        vision.
      </p>

      <div className="flex-1 min-h-4" />

      <button onClick={onContinue} className="w-full btn-primary shrink-0">
        I understand — Show me CowriPay
      </button>
    </div>
  );
}

function SlideTrust() {
  const stars = Array.from({ length: 40 }).map((_, i) => ({
    left: (i * 53) % 100,
    top: (i * 37) % 100,
    size: 1.5 + (i % 3),
    duration: 2 + (i % 4) * 0.7,
    delay: (i * 0.31) % 4,
  }));

  return (
    <div
      className="w-full h-full relative flex flex-col items-center justify-center px-6 overflow-hidden"
      style={{ background: "#0D2B55" }}
    >
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white twinkle"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      <div className="relative z-10 flex flex-col items-center gap-4">
        <div className="pulse-scale">
          <CowrieLogo size={100} />
        </div>
        <h1
          className="text-white text-2xl font-bold text-center leading-snug max-w-[300px]"
          style={{ fontFamily: SERIF }}
        >
          Your money. Your wealth. Your Nigeria.
        </h1>
        <p className="text-white/50 text-sm text-center max-w-[300px]">
          Bank-grade security. Nigerian ownership. Every naira protected.
        </p>

        <div className="flex flex-col gap-2.5 mt-2 w-full max-w-[260px]">
          <div className="flex items-center gap-2.5 text-white/80 text-xs">
            <span className="text-base">🔒</span>
            <span>Encrypted transactions</span>
          </div>
          <div className="flex items-center gap-2.5 text-white/80 text-xs">
            <span className="text-base">🇳🇬</span>
            <span>100% Nigerian owned</span>
          </div>
          <div className="flex items-center gap-2.5 text-white/80 text-xs">
            <span className="text-base">⚡</span>
            <span>Instant transfers</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SlideWealth() {
  return (
    <div
      className="w-full h-full relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, #C9922B 0%, #8B6420 100%)" }}
    >
      <svg viewBox="0 0 430 300" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE9B0" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FFE9B0" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="300" cy="130" r="85" fill="url(#sunGlow)" />
        <circle cx="300" cy="130" r="34" fill="#F4CE6B" />

        {/* Baobab, left */}
        <g fill="#3B2412">
          <rect x="50" y="168" width="22" height="95" rx="4" />
          <ellipse cx="61" cy="158" rx="52" ry="27" />
          <ellipse cx="30" cy="150" rx="26" ry="16" />
          <ellipse cx="92" cy="152" rx="24" ry="14" />
        </g>

        {/* Acacia, right */}
        <g fill="#2E1C0D">
          <rect x="356" y="175" width="8" height="88" rx="3" />
          <ellipse cx="360" cy="155" rx="62" ry="15" />
        </g>

        {/* Savanna horizon */}
        <path d="M0 210 Q110 194 220 206 T430 200 V300 H0 Z" fill="#5C3D14" />

        {/* Grass blades */}
        {Array.from({ length: 14 }).map((_, i) => {
          const x = 12 + i * 30;
          const h = 16 + (i % 4) * 6;
          return (
            <rect
              key={i}
              className="sway-blade"
              x={x}
              y={295 - h}
              width={4}
              height={h}
              rx={2}
              fill="#3D2A0E"
              style={{ animationDelay: `${(i * 0.18) % 2.6}s` }}
            />
          );
        })}
      </svg>

      <div className="absolute" style={{ bottom: 66, left: "50%", transform: "translateX(-50%)" }}>
        <CowrieShellIcon size={30} />
      </div>

      <div
        className="absolute bottom-0 left-0 w-full px-6 pb-10 pt-16 flex flex-col gap-2 text-center"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5), transparent)" }}
      >
        <h2 className="text-white text-xl font-bold" style={{ fontFamily: SERIF }}>
          Build wealth that lasts.
        </h2>
        <p className="text-white/85 text-sm">
          Save, invest, and grow — with an AI coach that knows your money personally.
        </p>
      </div>
    </div>
  );
}

const NIGERIA_PATH =
  "M 90 8 L 140 12 L 175 22 L 188 38 L 178 52 L 192 62 L 178 72 L 168 95 L 172 118 L 158 138 L 162 158 L 145 172 L 130 188 L 108 194 L 85 190 L 62 184 L 42 172 L 26 158 L 14 138 L 10 112 L 14 82 L 24 52 L 38 26 Z";

function SlideOwnership() {
  return (
    <div
      className="w-full h-full relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, #10B981 0%, #065F46 100%)" }}
    >
      <svg viewBox="0 0 430 300" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMax slice">
        {/* Leaf framing, left */}
        <g fill="#065F46" opacity="0.6">
          <path d="M0 40 C40 30 55 60 30 95 C10 75 0 55 0 40 Z" />
          <path d="M0 120 C35 115 48 145 22 175 C5 155 0 135 0 120 Z" />
        </g>
        {/* Leaf framing, right */}
        <g fill="#065F46" opacity="0.6">
          <path d="M430 30 C395 22 378 55 405 90 C422 68 430 46 430 30 Z" />
          <path d="M430 110 C398 105 383 138 410 168 C425 146 430 124 430 110 Z" />
        </g>

        {/* River */}
        <path
          d="M0 180 Q100 160 180 185 T430 175"
          fill="none"
          stroke="#5EEAD4"
          strokeOpacity="0.45"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Dense grass */}
        {Array.from({ length: 18 }).map((_, i) => {
          const x = 6 + i * 25;
          const h = 20 + (i % 5) * 9;
          return (
            <rect
              key={i}
              className="sway-blade"
              x={x}
              y={300 - h}
              width={5}
              height={h}
              rx={2.5}
              fill="#064E3B"
              style={{ animationDelay: `${(i * 0.15) % 2.8}s` }}
            />
          );
        })}
      </svg>

      <div className="absolute" style={{ bottom: 60, left: "18%" }}>
        <CowrieLogo size={54} />
      </div>

      <div className="absolute" style={{ top: "16%", left: "50%", transform: "translateX(-50%)" }}>
        <svg viewBox="0 0 200 200" width="118" height="118">
          <path d={NIGERIA_PATH} fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2.5" />
          <path d={NIGERIA_PATH} fill="#F4CE6B" className="map-fill-reveal" />
        </svg>
      </div>

      <div
        className="absolute bottom-0 left-0 w-full px-6 pb-10 pt-16 flex flex-col gap-1.5 text-center"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5), transparent)" }}
      >
        <h2 className="text-white text-xl font-bold" style={{ fontFamily: SERIF }}>
          Own a piece of Nigeria's future.
        </h2>
        <p className="text-white/85 text-sm">
          Nigerian-built. Nigerian-owned. Heading to the Nigerian Stock Exchange.
        </p>
        <p className="text-white/60 text-xs mt-0.5">Be a founder, not just a user.</p>
      </div>
    </div>
  );
}

function AuthChoice({ onSignUp, onSignIn }) {
  return (
    <div className="flex-1 flex flex-col app-gradient-bg text-white px-6 py-16 animate-screen-in">
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <CowrieLogo size={72} />
        <h1 className="text-2xl font-extrabold text-center" style={{ fontFamily: SERIF }}>
          Welcome to CowriPay
        </h1>
        <p className="text-subtext-dark text-sm text-center max-w-[280px]">
          Create an account or sign in to continue exploring the demo.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <button onClick={onSignUp} className="w-full btn-primary">
          Create Account
        </button>
        <button onClick={onSignIn} className="w-full btn-secondary font-semibold py-3.5">
          Sign In
        </button>
      </div>
    </div>
  );
}
