import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';
import heroShallowImg from '../../assets/hero-shallow.jpg';
import heroDeepImg from '../../assets/hero-deep.jpg';

interface HeroSectionProps {
  onExploreCamera: () => void;
  onUnderstandScience: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreCamera,
  onUnderstandScience,
}) => {
  // 0 = f/1.4 shallow focus, 100 = f/16 deep focus
  const [apertureBlend, setApertureBlend] = useState(12);
  const displayAperture = (1.4 + (apertureBlend / 100) * (16 - 1.4)).toFixed(1);

  return (
    <section
      id="discover"
      className="border-b border-[#dad3c5] bg-[#f4f0e8] px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-10 lg:pb-24 lg:pt-16"
    >
      <div className="mx-auto max-w-7xl">
        {/* Editorial Kicker */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[#dad3c5] pb-4 text-[11px] uppercase tracking-[0.22em] text-[#77746e]">
          <span>AN INTERACTIVE STUDY OF DEPTH, LIGHT &amp; OPTICS.</span>
          <span className="font-mono-tech text-[#242320]">ISSUE NO. 01 · OPTICS MONOGRAPH</span>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col justify-between space-y-8 pt-2"
          >
            <div className="space-y-6">
              <h1 className="font-editorial text-4xl leading-[1.03] text-[#242320] sm:text-5xl lg:text-[3.75rem]">
                THE ART OF
                <br />
                SEEING IN FOCUS.
              </h1>

              <p className="max-w-md text-base leading-relaxed text-[#77746e] sm:text-lg">
                Discover the invisible science behind every photograph. Explore how light,
                distance and aperture transform the world around you.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={onExploreCamera}
                  className="inline-flex items-center gap-2 border border-[#242320] bg-[#242320] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#f4f0e8] transition-colors hover:border-[#b85a28] hover:bg-[#b85a28]"
                >
                  Explore the Camera
                  <ArrowDownRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onUnderstandScience}
                  className="inline-flex items-center gap-2 border border-[#c2b9a7] bg-transparent px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#242320] transition-colors hover:border-[#242320]"
                >
                  Understand the Science
                </button>
              </div>
            </div>

            {/* Publication Metadata Strip */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#dad3c5] pt-6 text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-[#77746e]">
                  Optics Engine
                </div>
                <div className="mt-1 font-mono-tech text-[#242320]">Thin-Lens CoC</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-[#77746e]">
                  Formats
                </div>
                <div className="mt-1 font-mono-tech text-[#242320]">35mm · MF · Crop</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-[#77746e]">
                  Experiments
                </div>
                <div className="mt-1 font-mono-tech text-[#242320]">01 — 04 Guided</div>
              </div>
            </div>
          </motion.div>

          {/* Right Photographic Plate with Restrained Interactive Aperture Study */}
          <motion.figure
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="space-y-3"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#dad3c5] bg-[#171715]">
              <img
                src={heroDeepImg}
                alt="Rangefinder camera photographed at f/16 deep depth of field showing sharp background studio shelving"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <img
                src={heroShallowImg}
                alt="Same rangefinder camera photographed at f/1.4 shallow depth of field with natural background bokeh"
                style={{ opacity: 1 - apertureBlend / 100 }}
                className="absolute inset-0 h-full w-full object-cover transition-opacity duration-150"
              />
            </div>

            <div className="border border-[#dad3c5] bg-[#faf7f2] px-4 py-3">
              <div className="mb-2 flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={() => setApertureBlend(0)}
                  className={`font-mono-tech uppercase tracking-wider transition ${
                    apertureBlend < 30 ? 'font-semibold text-[#b85a28]' : 'text-[#77746e] hover:text-[#242320]'
                  }`}
                >
                  f/1.4 Shallow
                </button>
                <span className="font-mono-tech text-[#242320]">
                  PLATE I · f/{displayAperture} · 50mm
                </span>
                <button
                  type="button"
                  onClick={() => setApertureBlend(100)}
                  className={`font-mono-tech uppercase tracking-wider transition ${
                    apertureBlend > 70 ? 'font-semibold text-[#b85a28]' : 'text-[#77746e] hover:text-[#242320]'
                  }`}
                >
                  f/16 Deep
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={apertureBlend}
                onChange={(e) => setApertureBlend(parseInt(e.target.value, 10))}
                aria-label="Blend between f/1.4 shallow depth of field and f/16 deep depth of field"
                className="editorial-range"
              />
            </div>

            <figcaption className="text-xs leading-relaxed text-[#77746e]">
              Move the aperture plate control above to observe how stopping down from f/1.4 to f/16
              resolves the background studio shelves without shifting the focus plane.
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
};
