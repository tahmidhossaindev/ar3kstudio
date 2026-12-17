import Footer from '../components/Footer';
import MediaFrame from '../components/MediaFrame';
import SocialIcons from '../components/SocialIcons';
import { ABOUT_DATA, STUDIO_INFO } from '../data/portfolio';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-transparent text-[#DFCEBC]">
      <main className="pt-24 pb-12 px-5 md:px-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left Column */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-12">
          <h1 className="text-[24px] md:text-[30px] font-normal leading-[1.14] tracking-[-0.03em] text-[#A2876D] max-w-[540px]">
            {STUDIO_INFO.aboutHeadline}
          </h1>

          <div className="space-y-7 text-[14px] leading-[1.32] tracking-[-0.01em]">
            {/* Clients */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#4A3828] pt-4">
              <div className="text-[#8E755D]">Clients</div>
              <ul className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[#DFCEBC]">
                {ABOUT_DATA.clients.map((client) => (
                  <li key={client}>{client}</li>
                ))}
              </ul>
            </div>

            {/* Experience */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#4A3828] pt-4">
              <div className="text-[#8E755D]">Experience</div>
              <div className="col-span-2 space-y-2.5">
                {ABOUT_DATA.experience.map((item) => (
                  <div key={item.role} className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[#DFCEBC]">
                      {item.role} — {item.place}
                    </span>
                    <span className="text-[#8E755D]">{item.years}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recognition */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#4A3828] pt-4">
              <div className="text-[#8E755D]">Recognition</div>
              <div className="col-span-2 space-y-2">
                {ABOUT_DATA.recognition.map((item) => (
                  <div key={item.award} className="flex items-baseline justify-between gap-2">
                    <span className="text-[#DFCEBC]">{item.award}</span>
                    <span className="text-[#8E755D]">{item.year}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Social */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#4A3828] pt-4">
              <div className="text-[#8E755D]">Social</div>
              <SocialIcons
                size={18}
                className="col-span-2 flex items-center gap-5"
                itemClassName="nav-bouncy text-[#DFCEBC] hover:text-[#FFBC48]"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Portrait */}
        <div className="lg:col-span-6">
          <MediaFrame
            src={ABOUT_DATA.portrait}
            alt="Editorial profile portrait"
            className="w-full aspect-[4/5] lg:max-h-[76vh] border border-[#4A3828]"
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
