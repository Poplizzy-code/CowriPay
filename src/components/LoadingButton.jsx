import { useState } from "react";
import Spinner from "./Spinner.jsx";

const PROCESSING_MS = 550;

export default function LoadingButton({
  onClick,
  children,
  className = "btn-primary",
  processingLabel = "Processing...",
  disabled = false,
  type = "button",
}) {
  const [processing, setProcessing] = useState(false);

  const handleClick = () => {
    if (processing || disabled) return;
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onClick?.();
    }, PROCESSING_MS);
  };

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled || processing}
      className={`${className} flex items-center justify-center gap-2 disabled:opacity-60`}
    >
      {processing ? (
        <>
          <Spinner size={18} color="currentColor" />
          <span>{processingLabel}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
