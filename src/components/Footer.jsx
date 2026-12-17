import { Link } from 'react-router-dom';
import { STUDIO_INFO } from '../data/portfolio';

export default function Footer() {
  return (
    <footer className="w-full px-5 md:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-[#B5A08B] tracking-[-0.01em]">
      <div className="flex items-center gap-4">
        <span>© 2026 {STUDIO_INFO.name}. All rights reserved.</span>
        <Link
          to="/imprint"
          className="nav-bouncy text-[#DFCEBC] hover:text-[#FFBC48]"
        >
          Imprint
        </Link>
      </div>

      <div>
        Designed By{' '}
        <Link
          to={STUDIO_INFO.creditUrl}
          target="_blank"
          rel="noreferrer"
          className="nav-bouncy text-[#DFCEBC] hover:text-[#FFBC48]"
        >
          {STUDIO_INFO.credit}
        </Link>
      </div>
    </footer>
  );
}
