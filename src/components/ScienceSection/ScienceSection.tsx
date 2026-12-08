import React, { useState } from 'react';
import { SCIENCE_TOPICS } from '../../data/science';
import type { ScienceTopic } from '../../types/photography';
import { calculateDepthOfField } from '../../engine/depthOfField';
import { calculateBlurCircleMm, calculateFovDegrees } from '../../engine/optics';
import { formatAperture, formatDistance } from '../../engine/units';

interface ScienceSectionProps {
  onConceptExplored: (topicId: string) => void;
  exploredConcepts: string[];
}

const ScienceDiagram: React.FC<{
  visualType: ScienceTopic['visualType'];
  onInteract: () => void;
}> = ({ visualType, onInteract }) => {
  const [aperture, setAperture] = useState(2.0);
  const [focalLength, setFocalLength] = useState(50);
  const [cocPlaneDist, setCocPlaneDist] = useState(4.5);
  const [hyperfocalFocus, setHyperfocalFocus] = useState(1.8);

  if (visualType === 'aperture') {
    const openingR = Math.max(7, 42 - aperture * 1.55);
    const dof = calculateDepthOfField({
      focalLengthMm: 50,
      aperture,
      circleOfConfusionMm: 0.03,
      focusDistanceMm: 2500,
    });

    return (
      <div className="space-y-3 border border-[#dad3c5] bg-[#faf7f2] p-4">
        <div className="grid items-center gap-4 sm:grid-cols-[128px_1fr]">
          <svg
            viewBox="0 0 120 120"
            className="mx-auto h-28 w-28 bg-[#171715]"
            aria-label={`Aperture diaphragm at ${formatAperture(aperture)}`}
          >
            <circle cx="60" cy="60" r="49" fill="none" stroke="#3a3833" strokeWidth="1.5" />
            <circle
              cx="60"
              cy="60"
              r={openingR}
              fill="#b85a28"
              fillOpacity="0.24"
              stroke="#b85a28"
              strokeWidth="2"
            />
            <text
              x="60"
              y="64"
              textAnchor="middle"
              fill="#f4f0e8"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="600"
            >
              {formatAperture(aperture)}
            </text>
          </svg>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#77746e]">50 mm at 2.5 m</span>
              <span className="font-mono-tech font-medium text-[#242320]">
                DoF {formatDistance(dof.totalDepthOfFieldM)}
              </span>
            </div>
            <input
              type="range"
              min={1.4}
              max={22}
              step={0.2}
              value={aperture}
              onChange={(e) => {
                setAperture(parseFloat(e.target.value));
                onInteract();
              }}
              aria-label="Aperture demonstration slider"
              className="editorial-range"
            />
            <div className="flex justify-between font-mono-tech text-[10px] text-[#77746e]">
              <span>f/1.4 Wide</span>
              <span>f/22 Small</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'dof') {
    const dof = calculateDepthOfField({
      focalLengthMm: 50,
      aperture,
      circleOfConfusionMm: 0.03,
      focusDistanceMm: 3000,
    });
    const bandW = Math.min(200, Math.max(12, dof.totalDepthOfFieldM * 36));

    return (
      <div className="space-y-3 border border-[#dad3c5] bg-[#faf7f2] p-4">
        <svg viewBox="0 0 400 100" className="w-full bg-[#171715]">
          <line x1="20" y1="54" x2="380" y2="54" stroke="rgba(244,240,232,0.2)" strokeWidth="1" />
          <rect
            x={200 - bandW * 0.35}
            y="18"
            width={bandW}
            height="72"
            fill="#b85a28"
            fillOpacity="0.28"
            stroke="#b85a28"
          />
          <line x1="200" y1="14" x2="200" y2="92" stroke="#f4f0e8" strokeWidth="1.5" />
          <circle cx="200" cy="54" r="4" fill="#f4f0e8" />
          <text x="200" y="96" textAnchor="middle" fill="#a8a399" fontSize="9" fontFamily="monospace">
            Near {formatDistance(dof.nearFocusDistanceM)} — Focus 3.0 m — Far {formatDistance(dof.farFocusDistanceM)}
          </text>
        </svg>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-[#77746e]">Aperture:</span>
          <input
            type="range"
            min={1.4}
            max={16}
            step={0.2}
            value={aperture}
            onChange={(e) => {
              setAperture(parseFloat(e.target.value));
              onInteract();
            }}
            aria-label="Depth of field demonstration slider"
            className="editorial-range flex-1"
          />
          <span className="font-mono-tech text-[#242320]">{formatAperture(aperture)}</span>
        </div>
      </div>
    );
  }

  if (visualType === 'focal-length') {
    const fov = calculateFovDegrees(36, focalLength);
    const halfSpread = Math.min(40, Math.max(6, (fov / 100) * 44));

    return (
      <div className="space-y-3 border border-[#dad3c5] bg-[#faf7f2] p-4">
        <svg viewBox="0 0 400 100" className="w-full bg-[#171715]">
          <polygon
            points={`34,50 375,${50 - halfSpread} 375,${50 + halfSpread}`}
            fill="#b85a28"
            fillOpacity="0.22"
            stroke="#b85a28"
          />
          <rect x="18" y="41" width="16" height="18" fill="#f4f0e8" />
          <text x="372" y="18" textAnchor="end" fill="#f4f0e8" fontSize="9.5" fontFamily="monospace">
            {focalLength} mm · {fov.toFixed(1)}° Horizontal FOV
          </text>
        </svg>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-[#77746e]">Focal Length:</span>
          <input
            type="range"
            min={18}
            max={200}
            step={2}
            value={focalLength}
            onChange={(e) => {
              setFocalLength(parseInt(e.target.value, 10));
              onInteract();
            }}
            aria-label="Focal length demonstration slider"
            className="editorial-range flex-1"
          />
          <span className="font-mono-tech text-[#242320]">{focalLength} mm</span>
        </div>
      </div>
    );
  }

  if (visualType === 'coc') {
    const blurMm = calculateBlurCircleMm(50, 2.0, 2500, cocPlaneDist * 1000);
    const isWithinThreshold = blurMm <= 0.03;
    const discRadius = Math.max(3, Math.min(34, 3 + blurMm * 110));

    return (
      <div className="space-y-3 border border-[#dad3c5] bg-[#faf7f2] p-4">
        <div className="grid items-center gap-4 sm:grid-cols-[128px_1fr]">
          <svg
            viewBox="0 0 120 120"
            className="mx-auto h-28 w-28 bg-[#171715]"
            aria-label="Circle of confusion disc size preview"
          >
            <circle
              cx="60"
              cy="60"
              r={discRadius}
              fill={isWithinThreshold ? '#4b5642' : '#b85a28'}
              fillOpacity="0.45"
              stroke={isWithinThreshold ? '#8fa57d' : '#e07a42'}
              strokeWidth="1.5"
            />
            <circle
              cx="60"
              cy="60"
              r="6.3"
              fill="none"
              stroke="#f4f0e8"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
          </svg>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#77746e]">Point at {cocPlaneDist.toFixed(1)} m (Focus 2.5 m)</span>
              <span
                className={`font-mono-tech font-medium ${
                  isWithinThreshold ? 'text-[#4b5642]' : 'text-[#b85a28]'
                }`}
              >
                {blurMm.toFixed(3)} mm {isWithinThreshold ? '· Sharp' : '· Blurred'}
              </span>
            </div>
            <input
              type="range"
              min={1.2}
              max={10.0}
              step={0.1}
              value={cocPlaneDist}
              onChange={(e) => {
                setCocPlaneDist(parseFloat(e.target.value));
                onInteract();
              }}
              aria-label="Object distance for circle of confusion slider"
              className="editorial-range"
            />
            <div className="text-[11px] text-[#77746e]">
              Dashed inner circle = 0.030 mm Full Frame threshold.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // hyperfocal
  const res = calculateDepthOfField({
    focalLengthMm: 24,
    aperture: 11,
    circleOfConfusionMm: 0.03,
    focusDistanceMm: hyperfocalFocus * 1000,
  });
  const mapX = (m: number) => 35 + Math.min(1, m / 10) * 340;

  return (
    <div className="space-y-3 border border-[#dad3c5] bg-[#faf7f2] p-4">
      <svg viewBox="0 0 400 100" className="w-full bg-[#171715]">
        <line x1="35" y1="54" x2="375" y2="54" stroke="rgba(244,240,232,0.2)" strokeWidth="1" />
        <rect
          x={mapX(res.nearFocusDistanceM)}
          y="20"
          width={
            res.isFarLimitInfinity
              ? 380 - mapX(res.nearFocusDistanceM)
              : Math.max(8, mapX(res.farFocusDistanceM) - mapX(res.nearFocusDistanceM))
          }
          height="62"
          fill="#b85a28"
          fillOpacity="0.26"
          stroke="#b85a28"
        />
        <line
          x1={mapX(hyperfocalFocus)}
          y1="15"
          x2={mapX(hyperfocalFocus)}
          y2="86"
          stroke="#f4f0e8"
          strokeWidth="1.5"
        />
        <text x="35" y="14" fill="#a8a399" fontSize="9" fontFamily="monospace">
          24mm f/11 · H = {formatDistance(res.hyperfocalDistanceM)}
        </text>
        <text x="375" y="14" textAnchor="end" fill="#f4f0e8" fontSize="9" fontFamily="monospace">
          Sharp: {formatDistance(res.nearFocusDistanceM)} → {formatDistance(res.farFocusDistanceM)}
        </text>
      </svg>
      <div className="flex items-center gap-3 text-xs">
        <span className="text-[#77746e]">Focus Distance:</span>
        <input
          type="range"
          min={0.8}
          max={4.5}
          step={0.1}
          value={hyperfocalFocus}
          onChange={(e) => {
            setHyperfocalFocus(parseFloat(e.target.value));
            onInteract();
          }}
          aria-label="Hyperfocal distance demonstration slider"
          className="editorial-range flex-1"
        />
        <span className="font-mono-tech text-[#242320]">{hyperfocalFocus.toFixed(1)} m</span>
      </div>
    </div>
  );
};

export const ScienceSection: React.FC<ScienceSectionProps> = ({
  onConceptExplored,
  exploredConcepts,
}) => {
  return (
    <section
      id="science"
      className="border-b border-[#dad3c5] bg-[#f4f0e8] px-4 py-20 text-[#242320] sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 flex flex-col justify-between gap-4 border-b border-[#dad3c5] pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b85a28]">
              The Science Behind Focus
            </p>
            <h2 className="mt-2 font-editorial text-3xl leading-tight sm:text-4xl lg:text-5xl">
              Five principles that govern how a lens translates three-dimensional space onto a flat frame.
            </h2>
          </div>
          <div className="font-mono-tech text-xs text-[#77746e]">
            {exploredConcepts.length} / {SCIENCE_TOPICS.length} CONCEPTS EXPLORED
          </div>
        </div>

        <div className="divide-y divide-[#dad3c5]">
          {SCIENCE_TOPICS.map((topic) => {
            const explored = exploredConcepts.includes(topic.id);
            return (
              <article
                key={topic.id}
                onMouseEnter={() => onConceptExplored(topic.id)}
                className="grid gap-8 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-12"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-mono-tech font-semibold tracking-[0.18em] text-[#b85a28]">
                      SECTION {topic.number}
                    </span>
                    {explored && (
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#4b5642]">
                        · Read
                      </span>
                    )}
                  </div>

                  <h3 className="font-editorial text-2xl sm:text-3xl">
                    {topic.question}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#242320]/85 sm:text-base">
                    {topic.summary}
                  </p>

                  <div className="border-l-2 border-[#b85a28] pl-3.5 font-mono-tech text-xs text-[#242320]">
                    {topic.formula}
                  </div>

                  <p className="text-xs leading-relaxed text-[#77746e]">
                    <strong className="font-semibold text-[#242320]">Practical Example: </strong>
                    {topic.example}
                  </p>
                </div>

                <div>
                  <ScienceDiagram
                    visualType={topic.visualType}
                    onInteract={() => onConceptExplored(topic.id)}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
