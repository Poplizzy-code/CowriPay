import { useState, useRef } from "react";

export default function VoiceCommandButton({ onResult, onUnsupported }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const handleClick = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onUnsupported?.();
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-NG";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <button
      onClick={handleClick}
      aria-label={listening ? "Stop listening" : "Voice command"}
      className="absolute bottom-24 right-5 w-14 h-14 rounded-full bg-emerald flex items-center justify-center z-30"
      style={{ boxShadow: "0 4px 20px rgba(16,185,129,0.5)" }}
    >
      {listening ? (
        <div className="flex items-end gap-0.5 h-5">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="w-1 bg-white rounded-full voice-wave"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      ) : (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect x="9" y="3" width="6" height="11" rx="3" fill="white" />
          <path
            d="M5 11C5 14.9 8.1 18 12 18C15.9 18 19 14.9 19 11"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
          <line x1="12" y1="18" x2="12" y2="21" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
    </button>
  );
}
