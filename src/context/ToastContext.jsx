import { createContext, useContext, useCallback, useState, useRef } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    clearTimeout(timerRef.current);
    setToast({ message, type });
    timerRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const toastStyle = {
    success: "linear-gradient(135deg, #10B981, #059669)",
    error: "linear-gradient(135deg, #C0392B, #E74C3C)",
    info: "linear-gradient(135deg, #2563EB, #1D4ED8)",
    warning: "linear-gradient(135deg, #D97706, #C9922B)",
  };

  const toastIcon = {
    success: "✓",
    error: "✕",
    info: "ℹ",
    warning: "⚠",
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 w-[90%] z-50 animate-fade-in">
          <div
            className="rounded-xl px-4 py-3 text-sm font-medium text-white text-center flex items-center justify-center gap-2"
            style={{
              background: toastStyle[toast.type] || toastStyle.success,
              boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
            }}
          >
            <span className="text-base leading-none">{toastIcon[toast.type] || toastIcon.success}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
