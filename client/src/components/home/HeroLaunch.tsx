import { lazy, Suspense } from 'react';
import { Button } from '../ui/Button';
import { LoadingScreen } from '../ui/LoadingScreen';

const RobotScene = lazy(() =>
  import('../robot/RobotScene').then((m) => ({ default: m.RobotScene }))
);

interface HeroLaunchProps {
  onStartJourney: () => void;
  onHaveAccount: () => void;
}

const SIGN_TILES = [
  { label: 'HELLO', color: '#FFDD76', pos: 'top-4 left-2 sm:left-6' },
  { label: 'THANK YOU', color: '#4FD1B5', pos: 'top-10 right-2 sm:right-6' },
  { label: 'WATER', color: '#EABCA6', pos: 'bottom-16 left-0 sm:left-4' },
  { label: 'HELP', color: '#FF7A66', pos: 'bottom-10 right-0 sm:right-8' },
];

export function HeroLaunch({ onStartJourney, onHaveAccount }: HeroLaunchProps) {
  return (
    <section
      id="scene-launch"
      className="relative max-w-6xl mx-auto px-4 pt-10 pb-16 sm:pt-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
    >
      {/* Copy & CTAs */}
      <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
        <span className="inline-block px-3 py-1 rounded-full bg-[#1A2048] border-2 border-[#2B346F] text-xs font-bold uppercase tracking-wider text-[#4FD1B5]">
          Indian Sign Language First · 100% Visual
        </span>

        <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-tight text-[#F8F8FA]">
          Explore sign language in your{' '}
          <span className="text-[#FFDD76]">robot&apos;s galaxy.</span>
        </h1>

        <p className="text-base sm:text-lg text-[#F8F8FA]/85 max-w-xl mx-auto lg:mx-0">
          Travel from planet to planet, practise with gentle ghost hands on your own
          camera, and build real conversations — nothing depends on sound.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
          <Button variant="visor" size="lg" onClick={onStartJourney}>
            Start your journey
          </Button>
          <Button variant="panel" size="lg" onClick={onHaveAccount}>
            I already have an account
          </Button>
        </div>
      </div>

      {/* Robot + Small Planet + Bursting Sign Tiles */}
      <div className="lg:col-span-6 relative h-[380px] sm:h-[440px] flex items-center justify-center">
        {/* Small flat planet behind robot */}
        <svg
          viewBox="0 0 260 260"
          className="hero-planet absolute w-64 h-64 sm:w-80 sm:h-80 pointer-events-none"
          aria-hidden="true"
        >
          <circle cx="130" cy="130" r="92" fill="#1A2048" stroke="#2B346F" strokeWidth="4" />
          <circle cx="95" cy="95" r="14" fill="#2B346F" />
          <circle cx="165" cy="155" r="20" fill="#2B346F" />
          <ellipse
            cx="130"
            cy="130"
            rx="124"
            ry="28"
            fill="none"
            stroke="#EABCA6"
            strokeWidth="5"
            transform="rotate(-16 130 130)"
          />
        </svg>

        {/* Bursting hand-sign tiles */}
        {SIGN_TILES.map((tile) => (
          <div
            key={tile.label}
            className={`hero-tile absolute ${tile.pos} z-20 bg-[#1A2048] border-2 rounded-xl px-3 py-2 flex items-center gap-2 shadow-none`}
            style={{ borderColor: tile.color }}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
              <path
                d="M7 13V6a1.5 1.5 0 0 1 3 0v5m0-6a1.5 1.5 0 0 1 3 0v6m0-5a1.5 1.5 0 0 1 3 0v6m0-3a1.5 1.5 0 0 1 3 0v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6v-3a1.5 1.5 0 0 1 3 0"
                fill="none"
                stroke={tile.color}
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display font-bold text-xs tracking-wide text-[#F8F8FA]">
              {tile.label}
            </span>
          </div>
        ))}

        {/* Orbiting 3D Robot */}
        <div className="hero-robot relative z-10 w-full h-full">
          <Suspense fallback={<LoadingScreen label="Launching robot..." />}>
            <RobotScene mood="hello" />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
