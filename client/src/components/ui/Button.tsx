import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'visor' | 'copper' | 'aurora' | 'mars' | 'panel';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  visor:
    'bg-[#FFDD76] text-[#0E1230] border-b-4 border-[#C29E32] hover:bg-[#FFE48F]',
  copper:
    'bg-[#EABCA6] text-[#0E1230] border-b-4 border-[#B5866E] hover:bg-[#F1CAB7]',
  aurora:
    'bg-[#4FD1B5] text-[#0E1230] border-b-4 border-[#2D9A82] hover:bg-[#66DEC4]',
  mars:
    'bg-[#FF7A66] text-[#0E1230] border-b-4 border-[#C24B3A] hover:bg-[#FF8F7E]',
  panel:
    'bg-[#252D63] text-[#F8F8FA] border-b-4 border-[#13183A] hover:bg-[#2E3878]',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-base rounded-xl',
  lg: 'px-6 py-3.5 text-lg rounded-2xl',
};

export function Button({
  variant = 'panel',
  size = 'md',
  active = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={[
        'font-display font-bold inline-flex items-center justify-center gap-2',
        'transition-transform duration-75 cursor-pointer select-none',
        'active:translate-y-[2px] active:border-b-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDD76]',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        active ? 'ring-2 ring-[#4FD1B5] ring-offset-2 ring-offset-[#0E1230]' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}
