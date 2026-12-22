import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../data/northPointData';
import { ResilientImage } from './ResilientImage';
import heroBannerImg from '../assets/images/north_point_banner_8to9_1797845716742.jpg';

interface HeroAndSpacesProps {
  onJoinClick: () => void;
}

const ESSENTIALS = [
  { label: 'Specialty Cafe', value: '8:00 AM – 9:00 PM', detail: 'Monday to Friday · Open to public' },
  { label: 'Coached Classes', value: '25 Sessions', detail: 'Monday to Friday · Strength & mobility' },
  { label: 'Facility Space', value: '18,000 sq ft', detail: 'Daylight lifting floor & coffee bar' },
];

export function HeroAndSpaces({ onJoinClick }: HeroAndSpacesProps) {
  return (
    <>
      {/* Hero Section */}
      <section id="top" className="relative bg-[#030508] pt-16">
        <ResilientImage
          src={heroBannerImg}
          alt="North Point Cafe and Fitness Gym banner showing logo, athletes, values, and open hours 8:00 AM to 9:00 PM"
          className="block w-full h-auto max-h-[78vh] object-contain mx-auto bg-[#030508]"
          fallbackIcon="gym"
          fallbackLabel="North Point Cafe and Fitness Gym"
        />

        <div className="border-t border-white/10 bg-[#070B12]">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="max-w-xl">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Train Hard. Stay Focused. Be Unstoppable.
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-5 shrink-0">
              <button
                type="button"
                onClick={onJoinClick}
                className="inline-flex items-center justify-center rounded-sm bg-[#1E4D3B] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#163B2D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
              >
                Join North Point
              </button>
              <a
                href="#cafe"
                className="inline-flex items-center gap-2 text-sm font-medium text-white border-b border-white/50 pb-1 transition-colors duration-150 hover:border-white whitespace-nowrap shrink-0"
              >
                <span>Explore Cafe Menu</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 3-Column Essentials Strip */}
      <section aria-label="Facility overview" className="border-b border-[#DCDBD4] bg-white">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 divide-y divide-[#E6E5DE] sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          {ESSENTIALS.map((item) => (
            <div key={item.label} className="px-5 py-6 sm:px-8 sm:py-7">
              <p className="text-xs font-medium text-[#525B58]">{item.label}</p>
              <p className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#171B1A] tabular-nums">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-[#525B58]">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 01. Dual House Asymmetric Bento Showcase */}
      <section id="spaces" className="w-full bg-[#050911] text-white border-b border-[#1A263A]">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-6 border-b border-[#1A263A] pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#3B93FF]">
                One Architectural Roof
              </p>
              <h2
                className="font-display mt-2 text-4xl sm:text-5xl font-bold leading-[1.02] tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Built for Serious Training and Quiet Mornings
              </h2>
            </div>
            <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#A8B6C8]">
              Skip the commute between a commercial gym and a crowded cafe. Both spaces share natural light, honest materials, and the same neighborhood rhythm.
            </p>
          </div>

          {/* Asymmetric 12-column editorial grid */}
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Primary Wide Feature: Strength Floor */}
            <article className="lg:col-span-7 flex flex-col justify-between bg-[#0B121F] border border-[#1A263A] rounded-sm overflow-hidden">
              <div className="aspect-[4/3] lg:aspect-[16/10] w-full overflow-hidden bg-[#030508]">
                <ResilientImage
                  src={IMAGES.gymFloor}
                  alt="Minimalist strength floor with matte black squat racks and oak lifting platforms"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                  fallbackIcon="gym"
                  fallbackLabel="Strength Floor"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#6FA8FF] tabular-nums">
                    01. Strength &amp; Conditioning · Main Floor
                  </p>
                  <h3 className="font-display mt-2 text-3xl font-bold tracking-tight text-white">
                    Calibrated Platforms &amp; Turf Conditioning
                  </h3>
                  <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#A8B6C8]">
                    Eight oak-inlay power racks, competition kilo plates, dumbbells up to 60 kg, Concept2 ergometers, ski ergs, and a 25-meter sled turf lane designed for uncrowded sessions even at peak morning hours.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#1A263A] pt-4 text-xs text-[#8FA2B8]">
                  <span>8 lifting racks</span>
                  <span aria-hidden="true">·</span>
                  <span>25m turf track</span>
                  <span aria-hidden="true">·</span>
                  <span>Max 14 per coached class</span>
                </div>
              </div>
            </article>

            {/* Right Column Stack: Cafe + Recovery Studio */}
            <div className="lg:col-span-5 flex flex-col gap-8">
              <article className="flex flex-1 flex-col bg-[#0B121F] border border-[#1A263A] rounded-sm overflow-hidden">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#030508]">
                  <ResilientImage
                    src={IMAGES.espressoBar}
                    alt="Barista preparing fresh coffee drinks at the North Point Cafe counter"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                    fallbackIcon="cafe"
                    fallbackLabel="Coffee & Protein Shake Bar"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#6FA8FF] tabular-nums">
                      02. Specialty Cafe · Open to Public
                    </p>
                    <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-white">
                      Coffee &amp; Protein Shake Bar
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A8B6C8]">
                      Freshly brewed hot and iced coffee, slow-steeped cold brew, and blended protein shakes made to order.
                    </p>
                  </div>
                </div>
              </article>

              <article className="flex flex-1 flex-col bg-[#0B121F] border border-[#1A263A] rounded-sm overflow-hidden">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#030508]">
                  <ResilientImage
                    src={IMAGES.recoveryStudio}
                    alt="Bright daylight recovery studio with polished tiled floors, wide windows, wall mirrors, and a warm wood ceiling"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                    fallbackIcon="gym"
                    fallbackLabel="North Point Studio"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#6FA8FF] tabular-nums">
                      03. Mobility &amp; Breathwork · North Point Studio
                    </p>
                    <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-white">
                      Daylight Recovery Studio
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A8B6C8]">
                      An open, sunlit space with polished tiled floors, wide windows, full wall mirrors, and a warm wood ceiling—built for mobility sessions, yoga, core work, and quiet stretching between lifts.
                    </p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
