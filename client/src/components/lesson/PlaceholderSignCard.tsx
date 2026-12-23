import { useEffect, useState } from 'react';
import type { PlaceholderVideoOption } from '../../data/starterLesson';

interface PlaceholderSignCardProps {
  option: PlaceholderVideoOption;
  selected: boolean;
  onSelect: () => void;
}

export function PlaceholderSignCard({
  option,
  selected,
  onSelect,
}: PlaceholderSignCardProps) {
  const [phase, setPhase] = useState(0);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const interval = setInterval(
      () => setPhase((p) => (p + 0.15) % (Math.PI * 2)),
      slow ? 90 : 45
    );
    return () => clearInterval(interval);
  }, [slow]);

  // Simple animated hand position for the placeholder illustration
  let handX = 115;
  let handY = 75;
  if (option.motionType === 'wave') {
    handX = 122 + Math.sin(phase) * 18;
    handY = 58 + Math.cos(phase) * 6;
  } else if (option.motionType === 'chin') {
    handX = 95 + Math.sin(phase) * 14;
    handY = 66 + Math.sin(phase) * 10;
  } else if (option.motionType === 'palm') {
    handX = 90;
    handY = 86 - Math.abs(Math.sin(phase)) * 24;
  } else {
    handX = 90 + Math.cos(phase) * 18;
    handY = 78 + Math.sin(phase) * 16;
  }

  return (
    <div
      className={`rounded-2xl border-2 p-3 transition-colors flex flex-col gap-2.5 ${
        selected
          ? 'bg-[#252D63] border-[#FFDD76]'
          : 'bg-[#1A2048] border-[#2B346F] hover:border-[#EABCA6]'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFDD76] rounded-xl"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-display font-bold text-sm text-[#F8F8FA]">
            {option.label}
          </span>
          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#3A291A] text-[#FFDD76] border border-[#EABCA6]/50">
            Placeholder Video
          </span>
        </div>

        <div className="bg-[#0E1230] border border-[#2B346F] rounded-xl h-36 flex items-center justify-center overflow-hidden">
          <svg viewBox="0 0 180 130" className="w-full h-full" aria-hidden="true">
            {/* Simple signer silhouette */}
            <circle cx="90" cy="40" r="18" fill="#2B346F" />
            <path d="M52 125 C52 88 128 88 128 125 Z" fill="#2B346F" />
            {/* Animated hand indicator */}
            <circle cx={handX} cy={handY} r="13" fill={option.accent} />
            <circle cx={handX} cy={handY} r="5" fill="#0E1230" />
          </svg>
        </div>

        <p className="text-xs text-[#F8F8FA]/80 mt-2">{option.placeholderCue}</p>
      </button>

      <div className="flex items-center justify-between pt-1 border-t border-[#2B346F]">
        <button
          type="button"
          onClick={() => setSlow((s) => !s)}
          className="text-xs font-bold text-[#4FD1B5] hover:text-[#FFDD76] cursor-pointer"
        >
          {slow ? 'Speed: 0.5x' : 'Speed: 1x'}
        </button>
        <span className="text-[10px] text-[#EABCA6]">Not real ISL</span>
      </div>
    </div>
  );
}
