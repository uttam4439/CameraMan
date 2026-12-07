import React, { useMemo } from 'react';
import type { CameraSettings, DepthOfFieldResult } from '../../types/photography';
import { formatAperture, formatDistance } from '../../engine/unitConversion';

interface FocusVisualizerProps {
  settings: CameraSettings;
  result: DepthOfFieldResult;
  unit: 'm' | 'ft';
  variant?: 'dark' | 'light';
}

export const FocusVisualizer: React.FC<FocusVisualizerProps> = ({
  settings,
  result,
  unit,
  variant = 'dark',
}) => {
  const isDark = variant === 'dark';

  // Adaptive non-linear distance mapping (0..32m mapped cleanly onto SVG x-range)
  const geometry = useMemo(() => {
    const svgW = 860;
    const svgH = 260;
    const camX = 74;
    const maxTrackX = 795;
    const trackLen = maxTrackX - camX;
    const axisY = 148;

    // Power curve (d^0.58) gives generous resolution in 0.5m..8m while reaching 35m cleanly
    const maxScaleM = Math.max(
      26,
      settings.subjectDistanceM * 1.4,
      Number.isFinite(settings.focusDistanceM) ? settings.focusDistanceM * 1.25 : 26
    );
    const mapM = (meters: number): number => {
      if (!Number.isFinite(meters)) return maxTrackX;
      const clamped = Math.max(0, Math.min(maxScaleM, meters));
      return camX + Math.pow(clamped / maxScaleM, 0.58) * trackLen;
    };

    const nearX = result.isValid ? mapM(result.nearFocusDistanceM) : camX;
    const farX =
      result.isValid && !result.isFarLimitInfinity
        ? mapM(result.farFocusDistanceM)
        : maxTrackX;
    const focusX = mapM(settings.focusDistanceM);
    const subjectX = mapM(settings.subjectDistanceM);

    // Cone spread based on horizontal FOV (clamped visually)
    const halfAngleRad = result.isValid
      ? Math.min(0.62, Math.max(0.11, (result.horizontalFovDeg * Math.PI) / 360))
      : 0.35;

    const coneSpread = Math.tan(halfAngleRad) * 210;
    const topConeY = Math.max(24, axisY - coneSpread);
    const bottomConeY = Math.min(svgH - 36, axisY + coneSpread);

    const candidateTicks = [0.5, 1, 2, 4, 8, 15, 25].filter((m) => m <= maxScaleM);
    const ticks: number[] = [];
    let lastTickX = -Infinity;
    for (const m of candidateTicks) {
      const tx = mapM(m);
      if (tx - lastTickX >= 56) {
        ticks.push(m);
        lastTickX = tx;
      }
    }

    return {
      svgW,
      svgH,
      camX,
      maxTrackX,
      axisY,
      nearX,
      farX,
      focusX,
      subjectX,
      topConeY,
      bottomConeY,
      ticks,
      mapM,
    };
  }, [settings.subjectDistanceM, settings.focusDistanceM, result]);

  const educationalCaption = useMemo(() => {
    if (!result.isValid) {
      return 'Adjust focus distance beyond the lens focal length to compute valid ray geometry.';
    }
    if (!result.isSubjectInFocus) {
      return settings.focusDistanceM < settings.subjectDistanceM
        ? `Front-focused: the sharp band ends at ${formatDistance(result.farFocusDistanceM, unit)}, leaving your subject at ${formatDistance(settings.subjectDistanceM, unit)} behind the focus zone.`
        : `Back-focused: the sharp band starts at ${formatDistance(result.nearFocusDistanceM, unit)}, placing your subject at ${formatDistance(settings.subjectDistanceM, unit)} in front of the sharp zone.`;
    }
    if (result.isFarLimitInfinity) {
      return `Deep / Hyperfocal Zone: everything from ${formatDistance(result.nearFocusDistanceM, unit)} out to ∞ renders acceptably sharp (${formatAperture(settings.aperture)}, ${settings.focalLengthMm}mm).`;
    }
    return `Sharp Zone spans ${formatDistance(result.totalDepthOfFieldM, unit)} (${result.frontSharePercent}% in front of the focus plane, ${result.backSharePercent}% behind). Objects outside this amber band progressively blur.`;
  }, [result, settings, unit]);

  return (
    <section
      aria-label="Focus Geometry Visualizer"
      className={`rounded-2xl border p-4 sm:p-5 ${
        isDark
          ? 'border-white/10 bg-[#141418] text-[#f6f3ec]'
          : 'border-[#141418]/10 bg-white text-[#141418]'
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e58a33]">
            Optical Geometry Diagram
          </p>
          <h3 className="text-sm font-medium sm:text-base">
            Top-Down Focus Plane &amp; Depth Cone
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#e58a33]/35 border border-[#e58a33]" />
            Acceptable Sharpness (DoF)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Subject Position
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-3 bg-[#f6f3ec] border border-[#e58a33]" />
            Focus Plane
          </span>
        </div>
      </div>

      <div
        className={`overflow-hidden rounded-xl border ${
          isDark
            ? 'border-white/10 bg-[#0b0b0e]'
            : 'border-[#141418]/10 bg-[#faf7f2]'
        }`}
      >
        <svg
          viewBox={`0 0 ${geometry.svgW} ${geometry.svgH}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="Top-down optical visualization showing camera, near limit, focus plane, subject, far limit, and background depth"
        >
          <defs>
            <linearGradient id="dofBandGrad" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#e58a33" stopOpacity="0.16" />
              <stop offset="50%" stopColor="#e58a33" stopOpacity="0.30" />
              <stop offset="100%" stopColor="#e58a33" stopOpacity="0.14" />
            </linearGradient>
            <clipPath id="fovConeClip">
              <polygon
                points={`${geometry.camX},${geometry.axisY} ${geometry.maxTrackX},${geometry.topConeY} ${geometry.maxTrackX},${geometry.bottomConeY}`}
              />
            </clipPath>
          </defs>

          {/* Background Blur Zone & Foreground Blur Zone subtle labels */}
          <text
            x={geometry.camX + 26}
            y={28}
            fill={isDark ? '#78746d' : '#7a756c'}
            fontSize="10"
            fontWeight="600"
            letterSpacing="0.08em"
          >
            FOREGROUND BLUR
          </text>
          <text
            x={geometry.maxTrackX - 118}
            y={28}
            fill={isDark ? '#78746d' : '#7a756c'}
            fontSize="10"
            fontWeight="600"
            letterSpacing="0.08em"
          >
            BACKGROUND DEPTH
          </text>

          {/* Field of View Cone */}
          <polygon
            points={`${geometry.camX},${geometry.axisY} ${geometry.maxTrackX},${geometry.topConeY} ${geometry.maxTrackX},${geometry.bottomConeY}`}
            fill={isDark ? 'rgba(255,255,255,0.035)' : 'rgba(20,20,24,0.04)'}
            stroke={isDark ? 'rgba(255,255,255,0.14)' : 'rgba(20,20,24,0.16)'}
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Shaded Sharp DoF Region clipped inside FOV cone */}
          {result.isValid && (
            <g clipPath="url(#fovConeClip)">
              <rect
                x={geometry.nearX}
                y={0}
                width={Math.max(4, geometry.farX - geometry.nearX)}
                height={geometry.svgH}
                fill="url(#dofBandGrad)"
              />
            </g>
          )}

          {/* Optical Axis */}
          <line
            x1={geometry.camX}
            y1={geometry.axisY}
            x2={geometry.maxTrackX}
            y2={geometry.axisY}
            stroke={isDark ? 'rgba(255,255,255,0.18)' : 'rgba(20,20,24,0.2)'}
            strokeWidth="1"
          />

          {/* Distance ruler ticks */}
          {geometry.ticks.map((m) => {
            const x = geometry.mapM(m);
            return (
              <g key={m}>
                <line
                  x1={x}
                  y1={geometry.svgH - 30}
                  x2={x}
                  y2={geometry.svgH - 22}
                  stroke={isDark ? 'rgba(255,255,255,0.25)' : 'rgba(20,20,24,0.25)'}
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={geometry.svgH - 9}
                  textAnchor="middle"
                  fill={isDark ? '#78746d' : '#6e6961'}
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {formatDistance(m, unit)}
                </text>
              </g>
            );
          })}

          {/* Near & Far Limit Lines */}
          {result.isValid && (
            <>
              <line
                x1={geometry.nearX}
                y1={42}
                x2={geometry.nearX}
                y2={geometry.svgH - 36}
                stroke="#e58a33"
                strokeOpacity="0.65"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <text
                x={Math.max(geometry.camX + 18, geometry.nearX - 4)}
                y={52}
                textAnchor="end"
                fill="#e58a33"
                fontSize="10"
                fontWeight="600"
              >
                Near {formatDistance(result.nearFocusDistanceM, unit)}
              </text>

              {!result.isFarLimitInfinity ? (
                <>
                  <line
                    x1={geometry.farX}
                    y1={42}
                    x2={geometry.farX}
                    y2={geometry.svgH - 36}
                    stroke="#e58a33"
                    strokeOpacity="0.65"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={Math.min(geometry.maxTrackX - 6, geometry.farX + 6)}
                    y={52}
                    textAnchor="start"
                    fill="#e58a33"
                    fontSize="10"
                    fontWeight="600"
                  >
                    Far {formatDistance(result.farFocusDistanceM, unit)}
                  </text>
                </>
              ) : (
                <text
                  x={geometry.maxTrackX - 6}
                  y={52}
                  textAnchor="end"
                  fill="#e58a33"
                  fontSize="11"
                  fontWeight="700"
                >
                  Far Limit → ∞
                </text>
              )}
            </>
          )}

          {/* Focus Plane Line */}
          <line
            x1={geometry.focusX}
            y1={64}
            x2={geometry.focusX}
            y2={geometry.svgH - 38}
            stroke={isDark ? '#f6f3ec' : '#141418'}
            strokeWidth="2"
          />
          <rect
            x={Math.min(geometry.maxTrackX - 96, Math.max(geometry.camX + 8, geometry.focusX - 42))}
            y={64}
            width="84"
            height="19"
            rx="5"
            fill={isDark ? '#f6f3ec' : '#141418'}
          />
          <text
            x={Math.min(geometry.maxTrackX - 54, Math.max(geometry.camX + 50, geometry.focusX))}
            y={77}
            textAnchor="middle"
            fill={isDark ? '#0c0c0e' : '#f6f3ec'}
            fontSize="10"
            fontWeight="700"
          >
            Focus {formatDistance(settings.focusDistanceM, unit)}
          </text>

          {/* Subject Marker */}
          <g transform={`translate(${geometry.subjectX}, ${geometry.axisY})`}>
            <circle
              r="11"
              fill={
                result.isSubjectInFocus
                  ? 'rgba(52, 211, 153, 0.22)'
                  : 'rgba(245, 158, 11, 0.22)'
              }
            />
            <circle
              r="6"
              fill={result.isSubjectInFocus ? '#34d399' : '#f59e0b'}
              stroke={isDark ? '#0b0b0e' : '#ffffff'}
              strokeWidth="2"
            />
            <text
              y={32}
              textAnchor="middle"
              fill={result.isSubjectInFocus ? '#34d399' : '#f59e0b'}
              fontSize="10"
              fontWeight="700"
            >
              Subject ({formatDistance(settings.subjectDistanceM, unit)})
            </text>
          </g>

          {/* Camera Body Icon at Origin */}
          <g transform={`translate(${geometry.camX - 38}, ${geometry.axisY - 18})`}>
            <rect
              x="0"
              y="4"
              width="30"
              height="28"
              rx="5"
              fill={isDark ? '#25262e' : '#1e1f26'}
              stroke={isDark ? '#78746d' : '#141418'}
              strokeWidth="1.5"
            />
            <rect
              x="28"
              y="9"
              width="10"
              height="18"
              rx="2"
              fill="#e58a33"
            />
            <circle cx="15" cy="18" r="6" fill="#0b0b0e" stroke="#a6a39d" strokeWidth="1.5" />
            <text
              x="15"
              y="48"
              textAnchor="middle"
              fill={isDark ? '#a6a39d' : '#5b5852'}
              fontSize="10"
              fontWeight="600"
            >
              Camera
            </text>
          </g>
        </svg>
      </div>

      <p
        className={`mt-3 text-xs leading-relaxed ${
          isDark ? 'text-[#b7b3aa]' : 'text-[#5b5852]'
        }`}
      >
        {educationalCaption}
      </p>
    </section>
  );
};
