import React, { useState } from 'react';
import type { LessonDefinition } from '../../types/photography';
import { calculateDepthOfField } from '../../engine/depthOfField';
import { formatAperture, formatDistance } from '../../engine/unitConversion';

interface LessonDiagramProps {
  visualType: LessonDefinition['visualType'];
  onInteract: () => void;
}

export const LessonDiagram: React.FC<LessonDiagramProps> = ({
  visualType,
  onInteract,
}) => {
  const [apertureVal, setApertureVal] = useState(2.8);
  const [focalVal, setFocalVal] = useState(50);
  const [distanceVal, setDistanceVal] = useState(2.5);
  const [hyperfocalFocusVal, setHyperfocalFocusVal] = useState(3.5);

  if (visualType === 'aperture') {
    const openingRadius = Math.max(8, 44 - apertureVal * 1.65);
    const dof = calculateDepthOfField({
      focalLengthMm: 50,
      aperture: apertureVal,
      circleOfConfusionMm: 0.03,
      focusDistanceMm: 3000,
    });

    return (
      <div className="space-y-3 rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
        <div className="grid items-center gap-4 sm:grid-cols-[150px_1fr]">
          <svg
            viewBox="0 0 120 120"
            className="mx-auto h-32 w-32 rounded-full bg-[#141418] p-2"
            aria-label={`Lens iris opening at ${formatAperture(apertureVal)}`}
          >
            <circle cx="60" cy="60" r="52" fill="#1d1e24" stroke="#3a3b42" strokeWidth="2" />
            <circle
              cx="60"
              cy="60"
              r={openingRadius}
              fill="#e58a33"
              fillOpacity="0.22"
              stroke="#e58a33"
              strokeWidth="2.5"
            />
            <text
              x="60"
              y="64"
              textAnchor="middle"
              fill="#f6f3ec"
              fontSize="12"
              fontWeight="700"
              fontFamily="monospace"
            >
              {formatAperture(apertureVal)}
            </text>
          </svg>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-[#141418]">
              <span>Adjust Lens Iris</span>
              <span className="font-mono-tabular text-[#c46a18]">
                DoF at 3m (50mm): {formatDistance(dof.totalDepthOfFieldM)}
              </span>
            </div>
            <input
              type="range"
              min={1.4}
              max={22}
              step={0.2}
              value={apertureVal}
              onChange={(e) => {
                setApertureVal(parseFloat(e.target.value));
                onInteract();
              }}
              className="editorial-slider"
              aria-label="Aperture interactive diagram slider"
            />
            <div className="flex justify-between text-[11px] text-[#5b5852]">
              <span>f/1.4 (Wide opening)</span>
              <span>f/22 (Tiny pinhole)</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'dof') {
    const res = calculateDepthOfField({
      focalLengthMm: 50,
      aperture: apertureVal,
      circleOfConfusionMm: 0.03,
      focusDistanceMm: 3000,
    });
    const bandWidth = Math.min(200, Math.max(14, res.totalDepthOfFieldM * 38));

    return (
      <div className="space-y-3 rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
        <svg viewBox="0 0 420 110" className="w-full rounded-lg bg-[#141418]">
          <line x1="25" y1="60" x2="395" y2="60" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
          <rect
            x={210 - bandWidth * 0.35}
            y="18"
            width={bandWidth}
            height="84"
            rx="4"
            fill="#e58a33"
            fillOpacity="0.25"
            stroke="#e58a33"
          />
          <line x1="210" y1="14" x2="210" y2="104" stroke="#f6f3ec" strokeWidth="2" />
          <circle cx="210" cy="60" r="5" fill="#34d399" />
          <text x="210" y="100" textAnchor="middle" fill="#f6f3ec" fontSize="9" fontFamily="monospace">
            Focus Plane (3.0 m) · Sharp Band {formatDistance(res.totalDepthOfFieldM)}
          </text>
        </svg>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#141418]">Aperture:</span>
          <input
            type="range"
            min={1.4}
            max={16}
            step={0.2}
            value={apertureVal}
            onChange={(e) => {
              setApertureVal(parseFloat(e.target.value));
              onInteract();
            }}
            className="editorial-slider flex-1"
            aria-label="Depth of field band aperture slider"
          />
          <span className="font-mono-tabular text-xs font-semibold text-[#c46a18]">
            {formatAperture(apertureVal)}
          </span>
        </div>
      </div>
    );
  }

  if (visualType === 'focal-length') {
    const fov = 2 * Math.atan(36 / (2 * focalVal)) * (180 / Math.PI);
    const halfSpread = Math.min(46, Math.max(7, (fov / 100) * 48));

    return (
      <div className="space-y-3 rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
        <svg viewBox="0 0 420 115" className="w-full rounded-lg bg-[#141418]">
          <polygon
            points={`40,57 385,${57 - halfSpread} 385,${57 + halfSpread}`}
            fill="#e58a33"
            fillOpacity="0.2"
            stroke="#e58a33"
            strokeWidth="1.5"
          />
          <rect x="22" y="45" width="20" height="24" rx="4" fill="#f6f3ec" />
          <circle cx="260" cy="57" r="7" fill="#34d399" />
          <text x="380" y="20" textAnchor="end" fill="#f6f3ec" fontSize="10" fontFamily="monospace">
            {focalVal}mm · {fov.toFixed(1)}° Horizontal FOV
          </text>
        </svg>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#141418]">Focal Length:</span>
          <input
            type="range"
            min={18}
            max={200}
            step={2}
            value={focalVal}
            onChange={(e) => {
              setFocalVal(parseInt(e.target.value, 10));
              onInteract();
            }}
            className="editorial-slider flex-1"
            aria-label="Focal length angle of view slider"
          />
          <span className="font-mono-tabular text-xs font-semibold text-[#c46a18]">
            {focalVal} mm
          </span>
        </div>
      </div>
    );
  }

  if (visualType === 'hyperfocal') {
    // 24mm f/8 Full Frame -> H = 2.42m
    const res = calculateDepthOfField({
      focalLengthMm: 24,
      aperture: 8,
      circleOfConfusionMm: 0.03,
      focusDistanceMm: hyperfocalFocusVal * 1000,
    });
    const mapX = (m: number) => 45 + Math.min(1, m / 12) * 340;

    return (
      <div className="space-y-3 rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
        <svg viewBox="0 0 420 110" className="w-full rounded-lg bg-[#141418]">
          <line x1="45" y1="62" x2="385" y2="62" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <rect
            x={mapX(res.nearFocusDistanceM)}
            y="24"
            width={
              res.isFarLimitInfinity
                ? 390 - mapX(res.nearFocusDistanceM)
                : Math.max(8, mapX(res.farFocusDistanceM) - mapX(res.nearFocusDistanceM))
            }
            height="68"
            fill="#e58a33"
            fillOpacity="0.24"
            stroke="#e58a33"
          />
          <line
            x1={mapX(hyperfocalFocusVal)}
            y1="18"
            x2={mapX(hyperfocalFocusVal)}
            y2="96"
            stroke="#f6f3ec"
            strokeWidth="2"
          />
          <text x="45" y="18" fill="#a6a39d" fontSize="9.5" fontFamily="monospace">
            24mm f/8 · H = {formatDistance(res.hyperfocalDistanceM)}
          </text>
          <text x="385" y="18" textAnchor="end" fill="#e58a33" fontSize="9.5" fontFamily="monospace">
            Sharp: {formatDistance(res.nearFocusDistanceM)} → {formatDistance(res.farFocusDistanceM)}
          </text>
        </svg>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#141418]">Focus Distance:</span>
          <input
            type="range"
            min={0.8}
            max={6.0}
            step={0.1}
            value={hyperfocalFocusVal}
            onChange={(e) => {
              setHyperfocalFocusVal(parseFloat(e.target.value));
              onInteract();
            }}
            className="editorial-slider flex-1"
            aria-label="Hyperfocal focus distance slider"
          />
          <span className="font-mono-tabular text-xs font-semibold text-[#c46a18]">
            {hyperfocalFocusVal.toFixed(1)} m
          </span>
        </div>
      </div>
    );
  }

  // distance
  const res = calculateDepthOfField({
    focalLengthMm: 50,
    aperture: 2.8,
    circleOfConfusionMm: 0.03,
    focusDistanceMm: distanceVal * 1000,
  });

  return (
    <div className="space-y-3 rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
      <div className="grid grid-cols-2 gap-3 rounded-lg bg-[#141418] p-3.5 text-xs text-[#f6f3ec]">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-[#8f8b84]">
            Total Depth of Field
          </div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold text-[#e58a33]">
            {formatDistance(res.totalDepthOfFieldM)}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-[#8f8b84]">
            Background Blur Circle
          </div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold text-[#f6f3ec]">
            {res.backgroundBlurMm.toFixed(2)} mm
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-[#141418]">Subject Distance:</span>
        <input
          type="range"
          min={0.8}
          max={10}
          step={0.1}
          value={distanceVal}
          onChange={(e) => {
            setDistanceVal(parseFloat(e.target.value));
            onInteract();
          }}
          className="editorial-slider flex-1"
          aria-label="Subject distance slider"
        />
        <span className="font-mono-tabular text-xs font-semibold text-[#c46a18]">
          {distanceVal.toFixed(1)} m
        </span>
      </div>
    </div>
  );
};
