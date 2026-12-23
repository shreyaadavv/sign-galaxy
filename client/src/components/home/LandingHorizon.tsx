import { lazy, Suspense } from 'react';
import { Button } from '../ui/Button';
import { LoadingScreen } from '../ui/LoadingScreen';

const RobotScene = lazy(() =>
  import('../robot/RobotScene').then((m) => ({ default: m.RobotScene }))
);

interface LandingHorizonProps {
  onStartJourney: () => void;
}

export function LandingHorizon({ onStartJourney }: LandingHorizonProps) {
  return (
    <section
      id="scene-landing"
      className="relative max-w-6xl mx-auto px-4 pt-16 pb-0 overflow-hidden text-center"
    >
      <div className="max-w-2xl mx-auto space-y-5 relative z-20">
        <p className="text-xs font-bold uppercase tracking-widest text-[#FFDD76]">
          Ready for Liftoff?
        </p>
        <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#F8F8FA]">
          Your first sign takes less than two minutes.
        </h2>
        <p className="text-base sm:text-lg text-[#F8F8FA]/85">
          No account needed to try your first lesson. Your robot guide is watching and ready!
        </p>
        <div className="pt-2">
          <Button variant="visor" size="lg" onClick={onStartJourney}>
            Start your journey
          </Button>
        </div>
      </div>

      {/* Robot peeking up from planet horizon, pupils following cursor */}
      <div className="relative h-[300px] sm:h-[340px] mt-8 flex items-end justify-center">
        <div className="landing-robot relative z-10 w-72 sm:w-80 h-[310px] translate-y-10">
          <Suspense fallback={<LoadingScreen label="Landing on planet..." />}>
            <RobotScene mood="listening" />
          </Suspense>
        </div>

        {/* Planet horizon arc in foreground */}
        <svg
          viewBox="0 0 1200 180"
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[130%] max-w-none h-28 sm:h-36 z-20 pointer-events-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 180 Q600 -30 1200 180 Z"
            fill="#1A2048"
            stroke="#EABCA6"
            strokeWidth="5"
          />
        </svg>
      </div>
    </section>
  );
}
