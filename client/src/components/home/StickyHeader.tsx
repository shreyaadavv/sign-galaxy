import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';

interface StickyHeaderProps {
  showCta: boolean;
  onStartJourney: () => void;
}

export function StickyHeader({ showCta, onStartJourney }: StickyHeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#0E1230]/95 border-b-2 border-[#2B346F]">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 no-underline">
          <span className="w-3.5 h-3.5 rounded-full bg-[#FFDD76] inline-block" />
          <span className="font-display font-extrabold text-xl text-[#F8F8FA]">
            Sign Galaxy
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          <Link
            to="/lab"
            className="text-sm font-bold text-[#EABCA6] hover:text-[#FFDD76] px-2 py-1"
          >
            Expression Lab
          </Link>
          <div
            className={`transition-all duration-200 ${
              showCta
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 -translate-y-2 pointer-events-none'
            }`}
          >
            <Button variant="visor" size="sm" onClick={onStartJourney}>
              Start your journey
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
