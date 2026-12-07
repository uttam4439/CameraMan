import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Layers, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { AppRoute, LearningProgress } from '../types/photography';
import heroShallowImg from '../assets/hero-shallow.jpg';
import heroDeepImg from '../assets/hero-deep.jpg';
import { MISSIONS } from '../data/missions';
import { LESSONS } from '../data/lessons';

interface HomeProps {
  onNavigate: (route: AppRoute) => void;
  progress: LearningProgress;
}

export const Home: React.FC<HomeProps> = ({ onNavigate, progress }) => {
  // 0 = f/1.4 shallow DoF, 100 = f/16 deep DoF
  const [dofBlend, setDofBlend] = useState(15);

  const simulatedAperture = (1.4 + (dofBlend / 100) * (16 - 1.4)).toFixed(1);

  return (
    <div>
      {/* Dark Charcoal Studio Hero */}
      <section className="relative overflow-hidden bg-[#0c0c0e] studio-grid-bg px-4 pb-20 pt-10 text-[#f6f3ec] sm:px-6 sm:pt-14 lg:px-8 lg:pb-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_1.18fr] lg:gap-12">
            {/* Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#e58a33]">
                <Sparkles className="h-3.5 w-3.5" />
                Interactive Photography Science
              </div>

              <h1 className="text-4xl font-semibold leading-[1.02] tracking-tight text-[#f6f3ec] sm:text-5xl lg:text-6xl">
                THE ART OF SEEING WHAT OTHERS MISS.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#b7b3aa] sm:text-lg">
                Discover how light, distance and focus transform an ordinary scene into an
                extraordinary photograph.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('simulator')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#e58a33] px-6 py-3.5 text-sm font-semibold text-[#0c0c0e] transition hover:bg-[#ef9b47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e58a33] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0c0e]"
                >
                  Start Exploring
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('learn')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-6 py-3.5 text-sm font-medium text-[#f6f3ec] transition hover:border-white/40 hover:bg-white/10"
                >
                  Discover the Science
                </button>
              </div>

              {/* Introductory Statement */}
              <div className="border-t border-white/10 pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e58a33]">
                  Understand the science behind every beautiful photograph.
                </p>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#8f8b84]">
                  FOCUS replaces abstract camera formulas with hands-on visual intuition—letting
                  you bend optical physics in real time, solve visual missions, and see the
                  invisible geometry of focus.
                </p>
              </div>
            </motion.div>

            {/* Interactive Shallow vs Deep DoF Photographic Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#141418] shadow-2xl">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  {/* Base Deep Focus Photo (f/16) */}
                  <img
                    src={heroDeepImg}
                    alt="Studio rangefinder camera photographed at f/16 deep depth of field with crisp background shelves and warm Edison lamp"
                    className="absolute inset-0 h-full w-full object-cover"
                  />

                  {/* Layered Shallow Focus Photo (f/1.4) smoothly cross-faded + split revealed */}
                  <img
                    src={heroShallowImg}
                    alt="Same studio rangefinder camera photographed at f/1.4 shallow depth of field with creamy background bokeh"
                    style={{ opacity: 1 - dofBlend / 100 }}
                    className="absolute inset-0 h-full w-full object-cover transition-opacity duration-150"
                  />

                  {/* Top photographic telemetry badge */}
                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 text-xs backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-[#e58a33]" />
                    <span className="font-mono-tabular font-semibold text-[#f6f3ec]">
                      f/{simulatedAperture}
                    </span>
                    <span className="text-[#a6a39d]">·</span>
                    <span className="text-[#d9d5cc]">
                      {dofBlend < 35
                        ? 'Shallow DoF — Subject Isolated'
                        : dofBlend > 70
                          ? 'Deep DoF — Studio & Shelves Crisp'
                          : 'Transitional Focus Depth'}
                    </span>
                  </div>
                </div>

                {/* Interactive DoF Transition Bar */}
                <div className="border-t border-white/10 bg-[#121216] px-4 py-3.5 sm:px-5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => setDofBlend(0)}
                      className={`font-medium transition ${
                        dofBlend < 25 ? 'text-[#e58a33]' : 'text-[#a6a39d] hover:text-white'
                      }`}
                    >
                      Shallow (f/1.4)
                    </button>
                    <span className="hidden sm:inline text-[11px] uppercase tracking-[0.14em] text-[#78746d]">
                      Drag to morph Depth of Field
                    </span>
                    <button
                      type="button"
                      onClick={() => setDofBlend(100)}
                      className={`font-medium transition ${
                        dofBlend > 75 ? 'text-[#e58a33]' : 'text-[#a6a39d] hover:text-white'
                      }`}
                    >
                      Deep (f/16)
                    </button>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={dofBlend}
                    onChange={(e) => setDofBlend(parseInt(e.target.value, 10))}
                    aria-label="Morph between shallow depth of field at f/1.4 and deep depth of field at f/16"
                    className="optical-slider"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Warm Off-White Editorial Section */}
      <section className="bg-[#f6f3ec] editorial-grid-bg px-4 py-20 text-[#141418] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 border-b border-[#141418]/10 pb-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c46a18]">
                Three Pillars of Optical Control
              </p>
              <h2 className="mt-2 font-editorial text-3xl leading-tight sm:text-4xl lg:text-5xl">
                Every photograph is a deliberate negotiation between light, glass, and space.
              </h2>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#5b5852]">
              <span>
                Missions:{' '}
                <strong className="font-mono-tabular text-[#141418]">
                  {progress.completedMissions.length}/{MISSIONS.length}
                </strong>
              </span>
              <span>·</span>
              <span>
                Concepts:{' '}
                <strong className="font-mono-tabular text-[#141418]">
                  {progress.conceptsDiscovered.length}/{LESSONS.length}
                </strong>
              </span>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: SlidersHorizontal,
                eyebrow: '01 · Virtual Camera Lab',
                title: 'Interactive Simulator',
                body: 'Adjust aperture (f/1.4–f/22), focal length (18–200 mm), subject distance, focus plane, and sensor format with live optical feedback.',
                cta: 'Open Simulator',
                route: 'simulator' as AppRoute,
              },
              {
                icon: Compass,
                eyebrow: '02 · Visual Geometry',
                title: 'Photography Missions',
                body: 'Apply optical science to real photographic challenges—isolate portraits, lock hyperfocal landscapes, and nail razor-thin focus.',
                cta: 'Attempt Missions',
                route: 'missions' as AppRoute,
              },
              {
                icon: Layers,
                eyebrow: '03 · Field Guide',
                title: 'Visual Science Lessons',
                body: 'Explore interactive diagrams explaining aperture cones, circles of confusion, hyperfocal distance, and subject-to-background separation.',
                cta: 'Read Visual Guide',
                route: 'learn' as AppRoute,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="flex flex-col justify-between rounded-2xl border border-[#141418]/10 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c46a18]">
                        {card.eyebrow}
                      </span>
                      <Icon className="h-5 w-5 text-[#141418]/70" />
                    </div>
                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#141418]">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5b5852]">
                      {card.body}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate(card.route)}
                    className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#141418] transition hover:text-[#c46a18]"
                  >
                    {card.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
