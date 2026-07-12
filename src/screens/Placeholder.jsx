import ScreenHeader from "../components/ScreenHeader.jsx";

export default function Placeholder({ title }) {
  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title={title} />
      <div className="flex-1 flex flex-col items-center justify-center gap-3 px-8 text-center">
        <div className="w-16 h-16 rounded-full icon-circle-glass flex items-center justify-center">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3L13.6 8.4L19 10L13.6 11.6L12 17L10.4 11.6L5 10L10.4 8.4L12 3Z"
              stroke="#C9922B"
              strokeWidth="1.4"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </div>
        <p className="font-semibold text-white">{title}</p>
        <p className="text-sm text-subtext-dark">This feature is coming soon.</p>
      </div>
    </div>
  );
}
