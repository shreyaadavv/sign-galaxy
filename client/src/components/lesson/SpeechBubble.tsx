import type { ReactNode } from 'react';

interface SpeechBubbleProps {
  children: ReactNode;
  accent?: string;
}

export function SpeechBubble({ children, accent = '#FFDD76' }: SpeechBubbleProps) {
  return (
    <div
      className="relative bg-[#1A2048] border-2 rounded-2xl px-5 py-4 text-[#F8F8FA] text-base sm:text-lg leading-relaxed"
      style={{ borderColor: accent }}
    >
      {children}
    </div>
  );
}
