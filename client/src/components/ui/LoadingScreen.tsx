const SIGN_FACTS = [
  'Indian Sign Language (ISL) has its own grammar, distinct from spoken Hindi or English.',
  'Facial expressions and head movements are an essential part of sign language grammar.',
  'There are over 300 distinct sign languages used by Deaf communities around the world.',
  'In ISL, time words like "yesterday" or "tomorrow" usually come at the start of a sentence.',
];

interface LoadingScreenProps {
  factIndex?: number;
  label?: string;
}

/**
 * Branded loading screen: robot orbiting a tiny planet + verified sign language fact.
 * Never uses a plain spinner.
 */
export function LoadingScreen({
  factIndex = 0,
  label = 'Preparing your space explorer...',
}: LoadingScreenProps) {
  const fact = SIGN_FACTS[factIndex % SIGN_FACTS.length];

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center p-8 text-center bg-[#1A2048] border-2 border-[#2B346F] rounded-2xl"
    >
      <div className="relative w-32 h-32 flex items-center justify-center mb-4">
        {/* Tiny planet */}
        <svg viewBox="0 0 120 120" className="w-28 h-28" aria-hidden="true">
          <circle cx="60" cy="60" r="22" fill="#EABCA6" />
          <ellipse
            cx="60"
            cy="60"
            rx="38"
            ry="10"
            fill="none"
            stroke="#FFDD76"
            strokeWidth="3"
            transform="rotate(-18 60 60)"
          />
          <circle cx="52" cy="54" r="4" fill="#B5866E" />
          <circle cx="68" cy="65" r="3" fill="#B5866E" />
        </svg>

        {/* Orbiting mini-robot */}
        <div className="orbit-spin absolute inset-0 flex items-start justify-center">
          <svg viewBox="0 0 32 32" className="w-8 h-8 -mt-1" aria-hidden="true">
            <rect x="6" y="6" width="20" height="16" rx="6" fill="#F8F8FA" stroke="#EABCA6" strokeWidth="2" />
            <rect x="9" y="10" width="14" height="8" rx="3" fill="#0E1230" />
            <circle cx="13" cy="14" r="1.5" fill="#FFDD76" />
            <circle cx="19" cy="14" r="1.5" fill="#FFDD76" />
            <rect x="10" y="23" width="12" height="5" rx="2" fill="#F8F8FA" />
          </svg>
        </div>
      </div>

      <p className="font-display font-bold text-lg text-[#FFDD76] mb-2">{label}</p>
      <p className="text-sm text-[#F8F8FA]/85 max-w-md">{fact}</p>
    </div>
  );
}
