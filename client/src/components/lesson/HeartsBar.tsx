interface HeartsBarProps {
  hearts: number;
  maxHearts?: number;
  progressPct: number;
  onExit: () => void;
}

export function HeartsBar({
  hearts,
  maxHearts = 3,
  progressPct,
  onExit,
}: HeartsBarProps) {
  return (
    <header className="flex items-center gap-4">
      <button
        type="button"
        onClick={onExit}
        className="px-3 py-1.5 rounded-lg bg-[#1A2048] border-2 border-[#2B346F] text-xs font-bold text-[#F8F8FA] hover:border-[#EABCA6] cursor-pointer"
      >
        Exit
      </button>

      <div
        className="flex-1 h-4 bg-[#1A2048] border-2 border-[#2B346F] rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-[#4FD1B5] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="flex items-center gap-1" aria-label={`${hearts} of ${maxHearts} hearts left`}>
        {Array.from({ length: maxHearts }, (_, i) => {
          const filled = i < hearts;
          return (
            <svg key={i} viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
              <path
                d="M12 20.5s-7-4.5-9.2-8.4C1.1 9.1 2.7 5.5 6.3 5c2.1-.3 4 .8 5.7 2.6C13.7 5.8 15.6 4.7 17.7 5c3.6.5 5.2 4.1 3.5 7.1C19 16 12 20.5 12 20.5Z"
                fill={filled ? '#FF7A66' : '#1A2048'}
                stroke={filled ? '#FF7A66' : '#2B346F'}
                strokeWidth="2"
              />
            </svg>
          );
        })}
      </div>
    </header>
  );
}
