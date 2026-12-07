import React from 'react';
import type { DepthOfFieldResult } from '../../types/photography';
import { formatDistance } from '../../engine/unitConversion';

interface TelemetryBarProps {
  result: DepthOfFieldResult;
  unit: 'm' | 'ft';
  onToggleUnit: () => void;
}

export const TelemetryBar: React.FC<TelemetryBarProps> = ({
  result,
  unit,
  onToggleUnit,
}) => {
  if (!result.isValid) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-3 text-sm text-red-200">
        Invalid optical configuration: {result.errorReason}
      </div>
    );
  }

  const metrics = [
    {
      label: 'Near Focus Limit',
      value: formatDistance(result.nearFocusDistanceM, unit),
      sub:
        result.isFocusAtInfinity
          ? 'Starts at hyperfocal'
          : `${formatDistance(result.inFrontOfSubjectM, unit)} in front`,
    },
    {
      label: 'Far Focus Limit',
      value: formatDistance(result.farFocusDistanceM, unit),
      sub: result.isFarLimitInfinity
        ? 'Acceptably sharp to horizon'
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
      sub: `Eq. ${Math.round(result.equivalentFocalLengthMm)}mm · ${result.horizontalFovDeg.toFixed(1)}° FOV`,
    },
  ];

  return (
    <div className="rounded-2xl border border-white/10 bg-[#141418] p-3.5 sm:p-4">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8f8b84]">
          Calculated Optical Readout
        </span>
        <button
          type="button"
          onClick={onToggleUnit}
          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-mono-tabular text-[#d9d5cc] transition hover:border-white/25 hover:text-white"
        >
          Units: {unit === 'm' ? 'Meters (m)' : 'Feet (ft)'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-xl border border-white/[0.07] bg-[#0e0e11] px-3.5 py-2.5"
          >
            <div className="text-[11px] text-[#8f8b84]">{m.label}</div>
            <div
              className={`mt-1 font-mono-tabular text-lg font-semibold tracking-tight ${
                m.accent ? 'text-[#e58a33]' : 'text-[#f6f3ec]'
              }`}
            >
              {m.value}
            </div>
            <div className="mt-0.5 text-[11px] text-[#78746d]">{m.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
