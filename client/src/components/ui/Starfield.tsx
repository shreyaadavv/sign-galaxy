const LAYER_1 = [
  { x: 6, y: 12, r: 1.5 }, { x: 18, y: 42, r: 1.2 }, { x: 29, y: 78, r: 1.4 },
  { x: 41, y: 18, r: 1.2 }, { x: 54, y: 61, r: 1.5 }, { x: 68, y: 24, r: 1.2 },
  { x: 79, y: 84, r: 1.5 }, { x: 91, y: 37, r: 1.2 }, { x: 12, y: 89, r: 1.4 },
  { x: 63, y: 92, r: 1.2 },
];

const LAYER_2 = [
  { x: 11, y: 26, r: 2 }, { x: 24, y: 64, r: 1.8 }, { x: 37, y: 9, r: 2.1 },
  { x: 49, y: 48, r: 1.8 }, { x: 61, y: 76, r: 2.2 }, { x: 74, y: 15, r: 1.8 },
  { x: 86, y: 58, r: 2.1 }, { x: 95, y: 81, r: 1.8 }, { x: 4, y: 54, r: 2 },
];

const LAYER_3 = [
  { x: 15, y: 14, r: 2.8 }, { x: 33, y: 52, r: 2.6 }, { x: 57, y: 29, r: 3 },
  { x: 72, y: 68, r: 2.8 }, { x: 88, y: 19, r: 2.6 }, { x: 44, y: 88, r: 2.8 },
];

/**
 * 3-depth-layer flat starfield moving at different speeds.
 * Automatically pauses when prefers-reduced-motion is enabled.
 */
export function Starfield() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      <svg className="star-layer-1 absolute inset-0 w-full h-[120%]" viewBox="0 0 100 100" preserveAspectRatio="none">
        {LAYER_1.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.16} fill="#F8F8FA" opacity="0.45" />
        ))}
      </svg>
      <svg className="star-layer-2 absolute inset-0 w-full h-[120%]" viewBox="0 0 100 100" preserveAspectRatio="none">
        {LAYER_2.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.18} fill="#EABCA6" opacity="0.65" />
        ))}
      </svg>
      <svg className="star-layer-3 absolute inset-0 w-full h-[120%]" viewBox="0 0 100 100" preserveAspectRatio="none">
        {LAYER_3.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.2} fill="#FFDD76" opacity="0.85" />
        ))}
      </svg>
    </div>
  );
}
