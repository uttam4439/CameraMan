import React, { useMemo, useState } from 'react';
import type { CameraSettings, DepthOfFieldResult } from '../../types/photography';
import { formatAperture, formatDistance } from '../../engine/units';

interface FocusMetricsProps {
  settings: CameraSettings;
  result: DepthOfFieldResult;
  unit: 'm' | 'ft';
  onToggleUnit: () => void;
}

export const FocusMetrics: React.FC<FocusMetricsProps> = ({
  settings,
  result,
  unit,
  onToggleUnit,
}) => {
  const [diagramView, setDiagramView] = useState<'side' | 'top'>('side');

  const geometry = useMemo(() => {
    const svgW = 860;
    const svgH = 240;
    const camX = 86;
    const maxTrackX = 802;
    const trackLen = maxTrackX - camX;
    const axisY = diagramView === 'side' ? 104 : 136;
    const groundY = 204;

    const maxScaleM = Math.max(
      14,
      settings.subjectDistanceM * 1.45,
      Number.isFinite(settings.focusDistanceM) ? settings.focusDistanceM * 1.25 : 18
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

    const halfAngleRad = result.isValid
      ? Math.min(0.58, Math.max(0.09, (result.verticalFovDeg * Math.PI) / 360))
      : 0.32;
    const coneSpread = Math.tan(halfAngleRad) * 210;
    const topConeY = Math.max(18, axisY - coneSpread);
    const bottomConeY = Math.min(groundY, axisY + coneSpread);

    const candidateTicks = [0.5, 1, 2, 4, 8, 12, 18, 25].filter(
      (m) => m <= maxScaleM
    );
    const ticks: number[] = [];
    let lastTickX = -Infinity;
    for (const m of candidateTicks) {
      const tx = mapM(m);
      if (tx - lastTickX >= 60) {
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
      groundY,
      nearX,
      farX,
      focusX,
      subjectX,
      topConeY,
      bottomConeY,
      ticks,
      mapM,
    };
  }, [settings.subjectDistanceM, settings.focusDistanceM, result, diagramView]);

  const metrics = result.isValid
    ? [
        {
          label: 'Near Focus Limit',
          value: formatDistance(result.nearFocusDistanceM, unit),
          sub: result.isFocusAtInfinity
            ? 'Begins at hyperfocal'
            : `${formatDistance(result.inFrontOfSubjectM, unit)} in front`,
        },
        {
          label: 'Far Focus Limit',
          value: formatDistance(result.farFocusDistanceM, unit),
          sub: result.isFarLimitInfinity
            ? 'Sharp to horizon'
            : `${formatDistance(result.behindSubjectM, unit)} behind`,
        },
        {
          label: 'Total Depth of Field',
          value: formatDistance(result.totalDepthOfFieldM, unit),
          accent: true,
          sub: result.isFarLimitInfinity
            ? 'Infinite sharp band'
            : `${result.frontSharePercent}% front / ${result.backSharePercent}% back`,
        },
        {
          label: 'Hyperfocal Distance',
          value: formatDistance(result.hyperfocalDistanceM, unit),
          sub: `Eq. ${Math.round(result.equivalentFocalLengthMm)}mm`,
        },
      ]
    : [];

  return (
    <div className="space-y-4">
      {/* 4 Telemetry Cells */}
      <div className="border border-white/15 bg-[#1f1e1b] p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#a8a399]">
            Calculated Optical Measurements
          </span>
          <button
            type="button"
            onClick={onToggleUnit}
            className="border border-white/15 px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#f4f0e8] transition hover:border-[#b85a28]"
          >
            {unit === 'm' ? 'Metric (m)' : 'Imperial (ft)'}
          </button>
        </div>

        {!result.isValid ? (
          <div className="border border-[#b85a28]/40 bg-[#b85a28]/10 px-3 py-2 text-xs text-[#f4f0e8]">
            {result.errorReason}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {metrics.map((m) => (
              <div
                key={m.label}
                className="border border-white/10 bg-[#171715] px-3.5 py-3"
              >
                <div className="text-[11px] text-[#a8a399]">{m.label}</div>
                <div
                  className={`mt-1 font-mono-tech text-lg font-medium ${
                    m.accent ? 'text-[#df8654]' : 'text-[#f4f0e8]'
                  }`}
                >
                  {m.value}
                </div>
                <div className="mt-0.5 font-mono-tech text-[10px] text-[#77746e]">
                  {m.sub}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Optical Geometry Diagram */}
      <div className="border border-white/15 bg-[#1f1e1b] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#a8a399]">
              Optical Plane Diagram
            </span>
          </div>
          <div className="inline-flex border border-white/15 bg-[#171715] text-[10px] font-mono-tech uppercase tracking-wider">
            <button
              type="button"
              onClick={() => setDiagramView('side')}
              className={`px-3 py-1 transition ${
                diagramView === 'side'
                  ? 'bg-[#f4f0e8] text-[#171715] font-semibold'
                  : 'text-[#a8a399] hover:text-[#f4f0e8]'
              }`}
            >
              Side Profile
            </button>
            <button
              type="button"
              onClick={() => setDiagramView('top')}
              className={`px-3 py-1 transition ${
                diagramView === 'top'
                  ? 'bg-[#f4f0e8] text-[#171715] font-semibold'
                  : 'text-[#a8a399] hover:text-[#f4f0e8]'
              }`}
            >
              Top-Down
            </button>
          </div>
        </div>

        <div className="border border-white/10 bg-[#121210]">
          <svg
            viewBox={`0 0 ${geometry.svgW} ${geometry.svgH}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label="Optical diagram of focus plane and depth of field limits"
          >
            <defs>
              <clipPath id="studioConeClip">
                <polygon
                  points={`${geometry.camX},${geometry.axisY} ${geometry.maxTrackX},${geometry.topConeY} ${geometry.maxTrackX},${geometry.bottomConeY}`}
                />
              </clipPath>
            </defs>

            {diagramView === 'side' ? (
              <>
                <line
                  x1="28"
                  y1={geometry.groundY}
                  x2={geometry.maxTrackX + 20}
                  y2={geometry.groundY}
                  stroke="rgba(244,240,232,0.16)"
                />
                {/* Photographer silhouette */}
                <g transform={`translate(56, ${geometry.groundY})`} fill="#f4f0e8">
                  <circle cx="-4" cy="-118" r="9" />
                  <path d="M-15,-105 Q-4,-109 10,-103 L24,-99 L24,-93 L6,-94 L6,-54 L14,0 L5,0 L-4,-44 L-13,0 L-22,0 L-13,-54 Z" />
                  <rect x="14" y="-108" width="15" height="10" fill="#b85a28" />
                </g>

                <text
                  x="62"
                  y="24"
                  textAnchor="middle"
                  fill="#df8654"
                  fontSize="10.5"
                  fontFamily="monospace"
                >
                  {settings.focalLengthMm}mm {formatAperture(settings.aperture)}
                </text>

                <polygon
                  points={`${geometry.camX},${geometry.axisY} ${geometry.maxTrackX},${geometry.topConeY} ${geometry.maxTrackX},${geometry.bottomConeY}`}
                  fill="rgba(244,240,232,0.04)"
                  stroke="rgba(244,240,232,0.14)"
                />

                {result.isValid && (
                  <rect
                    x={geometry.nearX}
                    y={20}
                    width={Math.max(4, geometry.farX - geometry.nearX)}
                    height={geometry.groundY - 20}
                    fill="rgba(184,90,40,0.26)"
                  />
                )}

                {/* Subject silhouette */}
                <g
                  transform={`translate(${geometry.subjectX}, ${geometry.groundY})`}
                  fill={result.isSubjectInFocus ? '#f4f0e8' : '#a8a399'}
                >
                  <circle cx="0" cy="-116" r="10" />
                  <path d="M-11,-102 Q0,-106 11,-102 L14,-58 L9,-58 L11,0 L3,0 L0,-50 L-3,0 L-11,0 L-9,-58 L-14,-58 Z" />
                </g>

                <line
                  x1={geometry.focusX}
                  y1={20}
                  x2={geometry.focusX}
                  y2={geometry.groundY}
                  stroke="#f4f0e8"
                  strokeWidth="1.5"
                />
                <text
                  x={geometry.focusX}
                  y={geometry.groundY + 18}
                  textAnchor="middle"
                  fill="#f4f0e8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  Focus {formatDistance(settings.focusDistanceM, unit)} · DoF{' '}
                  {formatDistance(result.totalDepthOfFieldM, unit)}
                </text>
              </>
            ) : (
              <>
                <polygon
                  points={`${geometry.camX},${geometry.axisY} ${geometry.maxTrackX},${geometry.topConeY} ${geometry.maxTrackX},${geometry.bottomConeY}`}
                  fill="rgba(244,240,232,0.035)"
                  stroke="rgba(244,240,232,0.14)"
                  strokeDasharray="4 4"
                />
                {result.isValid && (
                  <g clipPath="url(#studioConeClip)">
                    <rect
                      x={geometry.nearX}
                      y={0}
                      width={Math.max(4, geometry.farX - geometry.nearX)}
                      height={geometry.svgH}
                      fill="rgba(184,90,40,0.28)"
                    />
                  </g>
                )}
                <line
                  x1={geometry.camX}
                  y1={geometry.axisY}
                  x2={geometry.maxTrackX}
                  y2={geometry.axisY}
                  stroke="rgba(244,240,232,0.18)"
                />
                {geometry.ticks.map((m) => {
                  const x = geometry.mapM(m);
                  return (
                    <g key={m}>
                      <line
                        x1={x}
                        y1={geometry.svgH - 28}
                        x2={x}
                        y2={geometry.svgH - 20}
                        stroke="rgba(244,240,232,0.25)"
                      />
                      <text
                        x={x}
                        y={geometry.svgH - 8}
                        textAnchor="middle"
                        fill="#77746e"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        {formatDistance(m, unit)}
                      </text>
                    </g>
                  );
                })}
                <line
                  x1={geometry.focusX}
                  y1={42}
                  x2={geometry.focusX}
                  y2={geometry.svgH - 36}
                  stroke="#f4f0e8"
                  strokeWidth="1.5"
                />
                <circle
                  cx={geometry.subjectX}
                  cy={geometry.axisY}
                  r="6"
                  fill={result.isSubjectInFocus ? '#8fa57d' : '#df8654'}
                />
                <text
                  x={geometry.subjectX}
                  y={geometry.axisY + 24}
                  textAnchor="middle"
                  fill="#f4f0e8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  Subject {formatDistance(settings.subjectDistanceM, unit)}
                </text>
              </>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
