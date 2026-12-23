export function ZeroGravity() {
  return (
    <section
      id="scene-zero-g"
      className="relative max-w-6xl mx-auto px-4 py-20 sm:py-28 overflow-hidden"
    >
      <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#4FD1B5]">
          Zero Gravity Practice
        </p>
        <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#F8F8FA]">
          Every unit is a planet. Every lesson is a star.
        </h2>
      </div>

      <div className="relative h-[420px] sm:h-[460px] max-w-4xl mx-auto">
        {/* Background planet (slow depth) */}
        <svg
          viewBox="0 0 120 120"
          className="zg-slow absolute top-6 left-4 sm:left-12 w-24 h-24 z-0"
          aria-hidden="true"
        >
          <circle cx="60" cy="60" r="46" fill="#1A2048" stroke="#EABCA6" strokeWidth="4" />
          <circle cx="44" cy="48" r="8" fill="#2B346F" />
          <circle cx="74" cy="72" r="11" fill="#2B346F" />
        </svg>

        {/* Screen 1 (front layer z-20 so robot dives behind it) */}
        <div className="zg-mid absolute top-8 left-6 sm:left-16 w-48 sm:w-56 bg-[#1A2048] border-2 border-[#FFDD76] rounded-2xl p-4 z-20">
          <div className="text-[11px] font-bold text-[#FFDD76] mb-2">CONSTELLATION · UNIT 1</div>
          <div className="h-24 bg-[#0E1230] rounded-xl border border-[#2B346F] flex items-center justify-center">
            <svg viewBox="0 0 120 60" className="w-28 h-14" aria-hidden="true">
              <path d="M20 45 L50 20 L80 35 L102 15" fill="none" stroke="#FFDD76" strokeWidth="2.5" strokeDasharray="4 4" />
              <circle cx="20" cy="45" r="5" fill="#4FD1B5" />
              <circle cx="50" cy="20" r="5" fill="#FFDD76" />
              <circle cx="80" cy="35" r="5" fill="#4FD1B5" />
              <circle cx="102" cy="15" r="6" fill="#FFDD76" />
            </svg>
          </div>
        </div>

        {/* Diving Robot Explorer (z-15: behind Screen 1, pops out over Screen 2) */}
        <div className="zg-robot absolute top-28 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <svg viewBox="0 0 120 130" className="w-28 h-32" aria-hidden="true">
            <rect x="26" y="12" width="68" height="54" rx="20" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="3.5" />
            <rect x="36" y="22" width="48" height="32" rx="11" fill="#0E1230" stroke="#FFDD76" strokeWidth="2.5" />
            <circle cx="49" cy="36" r="5" fill="#FFDD76" />
            <circle cx="71" cy="36" r="5" fill="#FFDD76" />
            <circle cx="47.5" cy="34" r="1.8" fill="#F8F8FA" />
            <circle cx="69.5" cy="34" r="1.8" fill="#F8F8FA" />
            <path d="M52 46 Q60 52 68 46" fill="none" stroke="#FFDD76" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="34" y="70" width="52" height="36" rx="12" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="3.5" />
            <rect x="14" y="74" width="16" height="24" rx="8" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="3" />
            <rect x="90" y="64" width="16" height="24" rx="8" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="3" />
          </svg>
        </div>

        {/* Screen 2 (z-0 so robot pops out in front of it) */}
        <div className="zg-fast absolute bottom-8 right-4 sm:right-14 w-52 sm:w-60 bg-[#1A2048] border-2 border-[#4FD1B5] rounded-2xl p-4 z-0">
          <div className="text-[11px] font-bold text-[#4FD1B5] mb-2">DAILY STREAK · 7 DAYS</div>
          <div className="space-y-2">
            <div className="h-3 rounded-full bg-[#0E1230] overflow-hidden">
              <div className="h-full w-4/5 bg-[#4FD1B5] rounded-full" />
            </div>
            <div className="text-xs text-[#F8F8FA]/80">4 / 5 signs mastered today</div>
          </div>
        </div>

        {/* Floating sign tile */}
        <div className="zg-fast absolute top-14 right-6 sm:right-24 bg-[#1A2048] border-2 border-[#FF7A66] rounded-xl px-3.5 py-2 z-20">
          <span className="font-display font-bold text-xs text-[#FF7A66]">
            FAMILY · ISL
          </span>
        </div>
      </div>
    </section>
  );
}
