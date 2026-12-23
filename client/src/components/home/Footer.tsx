import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="relative z-20 bg-[#1A2048] border-t-2 border-[#2B346F]">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#F8F8FA]/80">
        <div className="flex items-center gap-2.5">
          <span className="w-3 h-3 rounded-full bg-[#FFDD76]" />
          <span className="font-display font-bold text-[#F8F8FA]">Sign Galaxy</span>
          <span>· Indian Sign Language First</span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <Link to="/lab" className="text-[#EABCA6] hover:text-[#FFDD76] font-bold">
            Expression Lab
          </Link>
          <span>100% Sound-Independent</span>
          <span>On-Device Camera Privacy</span>
        </div>
      </div>
    </footer>
  );
}
