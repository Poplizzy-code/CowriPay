export default function ConfirmSheet({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onCancel} />
      <div className="relative w-full max-w-[430px] rounded-t-3xl p-6 pb-8 flex flex-col gap-4 animate-slide-up bg-navy border-t border-white/10">
        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto -mt-1" />
        <div className="flex flex-col gap-1.5">
          <h3 className="text-heading">{title}</h3>
          {description && <p className="text-sm text-subtext-dark">{description}</p>}
        </div>
        <div className="flex flex-col gap-3 mt-1">
          <button onClick={onConfirm} className={`w-full py-3.5 ${danger ? "btn-danger" : "btn-primary"}`}>
            {confirmLabel}
          </button>
          <button onClick={onCancel} className="w-full btn-secondary py-3.5">
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
