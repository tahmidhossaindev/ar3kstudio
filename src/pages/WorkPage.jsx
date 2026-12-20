import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import MediaFrame from '../components/MediaFrame';
import { CATEGORIES } from '../data/portfolio';

const CARD_LAYOUT = {
  portraits: {
    aspect: 'aspect-[3/4]',
    offset: 'md:mt-0',
  },
  couples: {
    aspect: 'aspect-[4/3]',
    offset: 'md:mt-16',
  },
  events: {
    aspect: 'aspect-[4/5]',
    offset: 'md:mt-6',
  },
};

// Optional per-photo framing adjustments so off-center covers sit balanced inside /work cards
// without altering the original gallery image.
const COVER_FRAME_STYLE = {
  '1000015353.JPG': {
    transform: 'scale(1.19)',
    transformOrigin: '0% 24%',
  },
};

export default function WorkPage() {
  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-transparent text-[#DFCEBC] overflow-x-hidden">
      <main className="relative z-10 pt-28 md:pt-32 pb-16 px-6 md:px-12 lg:px-16 flex-1 flex items-center max-w-6xl w-full mx-auto">
        {/* Staggered Liquid-Glass Mounted Cards (Keeping varied aspect ratios, no SaaS clutter) */}
        <section
          aria-label="Portfolio categories"
          className="w-full grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 items-start"
        >
          {CATEGORIES.map((category) => {
            const layout = CARD_LAYOUT[category.slug] || {
              aspect: 'aspect-[4/5]',
              offset: '',
            };

            return (
              <Link
                key={category.slug}
                to={`/work/${category.slug}`}
                className={`group card-bouncy liquid-glass liquid-glass-hover block rounded-xl p-2.5 pb-4 ${layout.offset}`}
              >
                <div
                  className={`relative overflow-hidden rounded-lg ${layout.aspect} bg-[#150F09] border border-white/10`}
                >
                  <div
                    className="w-full h-full"
                    style={COVER_FRAME_STYLE[category.cover.filename]}
                  >
                    <MediaFrame
                      media={category.cover}
                      className="w-full h-full"
                      imgClassName="w-full h-full object-cover object-[50%_20%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-300" />
                </div>

                <div className="pt-3.5 text-center">
                  <span className="font-editorial italic text-2xl md:text-[28px] tracking-[0.01em] text-[#F5ECE2] group-hover:text-[#FFBC48] transition-colors">
                    {category.title}
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      </main>

      <Footer />
    </div>
  );
}
