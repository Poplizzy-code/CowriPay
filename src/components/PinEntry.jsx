import { useState, useEffect, useCallback } from "react";
import NumberPad from "./NumberPad.jsx";
import Spinner from "./Spinner.jsx";

const PIN_LENGTH = 4;
const PROCESSING_MS = 550;

export default function PinEntry({ title, subtitle, error, onComplete, resetKey }) {
  const [digits, setDigits] = useState([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    setDigits([]);
    setProcessing(false);
  }, [resetKey]);

  const handleDigit = useCallback(
    (digit) => {
      if (digits.length >= PIN_LENGTH || processing) return;
      const next = [...digits, digit];
      setDigits(next);

      if (next.length === PIN_LENGTH) {
        const pin = next.join("");
        setTimeout(() => {
          setProcessing(true);
          setTimeout(() => {
            onComplete(pin);
            setDigits([]);
            setProcessing(false);
          }, PROCESSING_MS);
        }, 150);
      }
    },
    [digits, processing, onComplete]
  );

  const handleDelete = useCallback(() => {
    setDigits((prev) => prev.slice(0, -1));
  }, []);

  return (
    <div className="flex flex-col items-center gap-8 pt-6">
      <div className="text-center px-6">
        <h2 className="text-heading">{title}</h2>
        {subtitle && <p className="text-sm text-subtext-dark mt-1">{subtitle}</p>}
        {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
      </div>

      <div key={resetKey} className={`flex gap-4 ${error ? "animate-shake" : ""}`}>
        {[...Array(PIN_LENGTH)].map((_, i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full border-2 ${
              error ? "border-red-400" : "border-white/40"
            } ${i < digits.length ? (error ? "bg-red-400" : "bg-gold border-gold") : "bg-transparent"}`}
          />
        ))}
      </div>

      {processing ? (
        <div className="h-16 flex items-center justify-center gap-2 text-white">
          <Spinner size={20} color="#ffffff" />
          <span className="text-sm font-medium">Verifying...</span>
        </div>
      ) : (
        <NumberPad onDigit={handleDigit} onDelete={handleDelete} disabled={processing} />
      )}
    </div>
  );
}
