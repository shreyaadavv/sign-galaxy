/**
 * Crisp flat SVG fallback displayed if WebGL fails or is unavailable.
 */
export function RobotFallback({ moodLabel = 'idle' }: { moodLabel?: string }) {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full min-h-[260px] bg-[#1A2048] rounded-2xl border-2 border-[#2B346F] p-6 text-center">
      <svg viewBox="0 0 180 200" className="w-40 h-44" aria-label={`Robot guide (${moodLabel})`}>
        {/* Helmet */}
        <rect x="42" y="20" width="96" height="76" rx="28" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="4" />
        {/* Ear cups */}
        <rect x="30" y="44" width="14" height="28" rx="6" fill="#EABCA6" />
        <rect x="136" y="44" width="14" height="28" rx="6" fill="#EABCA6" />
        {/* Face screen */}
        <rect x="54" y="34" width="72" height="48" rx="16" fill="#0E1230" stroke="#FFDD76" strokeWidth="3" />
        {/* Glossy eyes + sparkles */}
        <circle cx="74" cy="54" r="7" fill="#FFDD76" />
        <circle cx="106" cy="54" r="7" fill="#FFDD76" />
        <circle cx="72" cy="51" r="2.2" fill="#F8F8FA" />
        <circle cx="104" cy="51" r="2.2" fill="#F8F8FA" />
        {/* Smile */}
        <path d="M 80 68 Q 90 76 100 68" fill="none" stroke="#FFDD76" strokeWidth="3.5" strokeLinecap="round" />
        {/* Torso */}
        <rect x="52" y="102" width="76" height="54" rx="18" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="4" />
        <rect x="70" y="116" width="40" height="20" rx="6" fill="#1A2048" />
        <circle cx="82" cy="126" r="4" fill="#4FD1B5" />
        <circle cx="98" cy="126" r="4" fill="#FFDD76" />
        {/* Mitten arms */}
        <rect x="28" y="106" width="18" height="34" rx="9" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="3" />
        <rect x="134" y="106" width="18" height="34" rx="9" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="3" />
        {/* Boots */}
        <rect x="58" y="160" width="24" height="20" rx="8" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="3" />
        <rect x="98" y="160" width="24" height="20" rx="8" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="3" />
      </svg>
      <span className="mt-2 text-xs text-[#EABCA6] font-bold uppercase tracking-wider">
        2D Fallback Mode ({moodLabel})
      </span>
    </div>
  );
}
