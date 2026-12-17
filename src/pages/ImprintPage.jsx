import Footer from '../components/Footer';
import { IMPRINT_ROWS } from '../data/portfolio';

export default function ImprintPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-transparent text-[#DFCEBC]">
      <main className="pt-24 pb-12 px-5 md:px-8 flex-1">
        <h1 className="text-[clamp(2.8rem,8.5vw,7rem)] font-medium uppercase leading-[0.93] tracking-[-0.04em] text-[#A2876D]">
          IMPRINT
        </h1>

        <dl className="mt-14 max-w-3xl divide-y divide-[#4A3828] border-t border-b border-[#4A3828] text-[14px] leading-[1.35] tracking-[-0.01em]">
          {IMPRINT_ROWS.map((row) => (
            <div key={row.label} className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-[#8E755D]">{row.label}</dt>
              <dd className="sm:col-span-2 text-[#DFCEBC]">{row.value}</dd>
            </div>
          ))}
        </dl>
      </main>

      <Footer />
    </div>
  );
}
