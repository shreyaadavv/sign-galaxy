import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`bg-[#1A2048] border-2 border-[#2B346F] rounded-2xl p-5 ${className}`}
    >
      {children}
    </div>
  );
}
