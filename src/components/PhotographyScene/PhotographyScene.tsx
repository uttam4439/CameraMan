import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Grid3X3 } from 'lucide-react';
import type { CameraSettings, DepthOfFieldResult } from '../../types/photography';
import { deriveOpticalBlurProfile } from '../../engine/optics';
import { calculateExposureSummary } from '../../engine/exposure';
import { formatAperture, formatDistance } from '../../engine/units';
import { LIGHTING_PRESETS, SENSORS } from '../../data/cameraPresets';
import { SUBJECTS } from '../../data/subjects';
import macroFlowerImg from '../../assets/macro-flower.jpg';
import heroDeepImg from '../../assets/hero-deep.jpg';

interface PhotographySceneProps {
  settings: CameraSettings;
  result: DepthOfFieldResult;
  compact?: boolean;
}

function drawBlurred(
  targetCtx: CanvasRenderingContext2D,
  width: number,
  height: number,
  blurPx: number,
  drawFn: (ctx: CanvasRenderingContext2D) => void
) {
  const off = document.createElement('canvas');
  const pad = Math.ceil(blurPx * 2.4);
  off.width = width + pad * 2;
  off.height = height + pad * 2;
  const octx = off.getContext('2d');
  if (!octx) return;

  octx.save();
  octx.translate(pad, pad);
  drawFn(octx);
  octx.restore();

  targetCtx.save();
  if (blurPx > 0.25 && 'filter' in targetCtx) {
    targetCtx.filter = `blur(${blurPx.toFixed(2)}px)`;
  }
  targetCtx.drawImage(off, -pad, -pad);
  targetCtx.restore();
}

export const PhotographyScene: React.FC<PhotographySceneProps> = ({
  settings,
  result,
  compact = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showGrid, setShowGrid] = useState(false);
  const [imagesLoadedTick, setImagesLoadedTick] = useState(0);

  const imageMapRef = useRef<{
    macro?: HTMLImageElement;
    studio?: HTMLImageElement;
  }>({});

  useEffect(() => {
    const loadImg = (key: 'macro' | 'studio', src: string) => {
      if (imageMapRef.current[key]) return;
      const img = new Image();
      img.onload = () => setImagesLoadedTick((t) => t + 1);
      img.src = src;
      imageMapRef.current[key] = img;
    };
    loadImg('macro', macroFlowerImg);
    loadImg('studio', heroDeepImg);
  }, []);

  const blurProfile = useMemo(
    () => deriveOpticalBlurProfile(settings, result),
    [settings, result]
  );

  const exposureSummary = useMemo(
    () => calculateExposureSummary(settings.aperture, settings.exposure),
    [settings.aperture, settings.exposure]
  );

  const sensor = SENSORS[settings.sensorId];
  const subjectSpec = SUBJECTS[settings.subjectType];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 960;
    const height = compact ? 500 : 580;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    ctx.clearRect(0, 0, width, height);

    const eqFocal = result.isValid
      ? result.equivalentFocalLengthMm
      : settings.focalLengthMm * sensor.cropFactor;

    const fovZoom = Math.max(0.62, Math.min(2.3, Math.pow(eqFocal / 50, 0.55)));
    const distanceScale = Math.max(
      0.55,
      Math.min(1.65, 2.0 / Math.max(0.5, settings.subjectDistanceM))
    );

    const photoObj =
      settings.subjectType === 'macro-flower'
        ? imageMapRef.current.macro
        : settings.subjectType === 'studio-camera'
          ? imageMapRef.current.studio
          : undefined;

    if (photoObj && photoObj.complete && photoObj.naturalWidth > 0) {
      // Multi-plane optical rendering over real editorial photography
      const zoom = Math.max(1.0, Math.min(2.15, fovZoom * (0.72 + distanceScale * 0.28)));
      const anchorX = subjectSpec.focalAnchorX;
      const anchorY = subjectSpec.focalAnchorY;

      const drawFramedPhoto = (pctx: CanvasRenderingContext2D) => {
        const imgAspect = photoObj.naturalWidth / photoObj.naturalHeight;
        const viewAspect = width / height;
        let baseW = width;
        let baseH = height;
        if (imgAspect > viewAspect) {
          baseH = height;
          baseW = height * imgAspect;
        } else {
          baseW = width;
          baseH = width / imgAspect;
        }

        const drawW = baseW * zoom;
        const drawH = baseH * zoom;
        const offsetX = Math.min(
          0,
          Math.max(width - drawW, width * 0.5 - drawW * anchorX)
        );
        const offsetY = Math.min(
          0,
          Math.max(height - drawH, height * 0.5 - drawH * anchorY)
        );

        pctx.drawImage(photoObj, offsetX, offsetY, drawW, drawH);
      };

      // 1. Base Background Blurred Layer
      drawBlurred(ctx, width, height, blurProfile.backgroundBlurPx, drawFramedPhoto);

      // 2. Subject Sharp Region (blurred only by subjectBlurPx when out of focus)
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = width;
      maskCanvas.height = height;
      const mctx = maskCanvas.getContext('2d');
      if (mctx) {
        drawBlurred(mctx, width, height, blurProfile.subjectBlurPx, drawFramedPhoto);

        // Soft feathered radial subject depth mask centered around focal anchor
        mctx.globalCompositeOperation = 'destination-in';
        const cx = width * (settings.subjectType === 'macro-flower' ? 0.66 : 0.5);
        const cy = height * (settings.subjectType === 'macro-flower' ? 0.42 : 0.54);
        const rad = Math.max(width, height) * subjectSpec.focalRadius * Math.min(1.45, 0.78 + zoom * 0.3);
        const maskGrad = mctx.createRadialGradient(cx, cy, rad * 0.42, cx, cy, rad * 1.15);
        maskGrad.addColorStop(0, 'rgba(0,0,0,1)');
        maskGrad.addColorStop(0.65, 'rgba(0,0,0,0.88)');
        maskGrad.addColorStop(1, 'rgba(0,0,0,0)');
        mctx.fillStyle = maskGrad;
        mctx.fillRect(0, 0, width, height);

        ctx.drawImage(maskCanvas, 0, 0);
      }

      // 3. Foreground Blurred Edge Band (bottom margin)
      if (blurProfile.foregroundBlurPx > 0.8) {
        const fgCanvas = document.createElement('canvas');
        fgCanvas.width = width;
        fgCanvas.height = height;
        const fctx = fgCanvas.getContext('2d');
        if (fctx) {
          drawBlurred(fctx, width, height, blurProfile.foregroundBlurPx, drawFramedPhoto);
          fctx.globalCompositeOperation = 'destination-in';
          const fgGrad = fctx.createLinearGradient(0, height * 0.68, 0, height);
          fgGrad.addColorStop(0, 'rgba(0,0,0,0)');
          fgGrad.addColorStop(1, 'rgba(0,0,0,0.92)');
          fctx.fillStyle = fgGrad;
          fctx.fillRect(0, 0, width, height);
          ctx.drawImage(fgCanvas, 0, 0);
        }
      }
    } else {
      // Atmospheric layered editorial scenes for Portrait and Forest & Landscape
      const lightSpec = LIGHTING_PRESETS[settings.exposure.lightingPreset];
      const bgZoom = 0.92 + (fovZoom - 0.62) * 0.42;

      const drawBg = (bctx: CanvasRenderingContext2D) => {
        const sky = bctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, lightSpec.skyTop);
        sky.addColorStop(0.7, lightSpec.skyBottom);
        sky.addColorStop(1, '#151412');
        bctx.fillStyle = sky;
        bctx.fillRect(-50, -50, width + 100, height + 100);

        bctx.save();
        bctx.translate(width / 2, height * 0.5);
        bctx.scale(bgZoom, bgZoom);
        bctx.translate(-width / 2, -height * 0.5);

        if (settings.subjectType === 'portrait') {
          // Warm architectural interior panels & soft window glow
          const windowGlow = bctx.createRadialGradient(
            width * 0.25,
            height * 0.35,
            20,
            width * 0.25,
            height * 0.35,
            380
          );
          windowGlow.addColorStop(0, 'rgba(244, 224, 194, 0.32)');
          windowGlow.addColorStop(1, 'rgba(23, 23, 21, 0)');
          bctx.fillStyle = windowGlow;
          bctx.fillRect(0, 0, width, height);

          bctx.fillStyle = 'rgba(244, 240, 232, 0.045)';
          for (let x = 80; x < width; x += 130) {
            bctx.fillRect(x, 30, 12, height * 0.72);
          }
        } else {
          // Forest & misty ridge horizon
          bctx.fillStyle = '#212722';
          bctx.beginPath();
          bctx.moveTo(0, height * 0.68);
          bctx.lineTo(width * 0.22, height * 0.40);
          bctx.lineTo(width * 0.45, height * 0.54);
          bctx.lineTo(width * 0.68, height * 0.34);
          bctx.lineTo(width, height * 0.52);
          bctx.lineTo(width, height);
          bctx.lineTo(0, height);
          bctx.closePath();
          bctx.fill();

          const mist = bctx.createLinearGradient(0, height * 0.42, 0, height * 0.78);
          mist.addColorStop(0, 'rgba(244, 240, 232, 0)');
          mist.addColorStop(0.55, 'rgba(244, 240, 232, 0.14)');
          mist.addColorStop(1, 'rgba(23, 23, 21, 0)');
          bctx.fillStyle = mist;
          bctx.fillRect(0, height * 0.4, width, height * 0.4);
        }
        bctx.restore();
      };

      drawBlurred(ctx, width, height, blurProfile.backgroundBlurPx * 0.85, drawBg);

      // Subtle optical bokeh orbs
      const bokehPts = [
        { x: 0.18, y: 0.28, r: 7 },
        { x: 0.30, y: 0.21, r: 5 },
        { x: 0.74, y: 0.25, r: 8 },
        { x: 0.85, y: 0.36, r: 6 },
      ];
      ctx.save();
      for (const pt of bokehPts) {
        const r = Math.max(pt.r, blurProfile.bokehDiameterPx * 0.75);
        const grad = ctx.createRadialGradient(
          pt.x * width,
          pt.y * height,
          r * 0.15,
          pt.x * width,
          pt.y * height,
          r
        );
        grad.addColorStop(0, 'rgba(244, 224, 190, 0.45)');
        grad.addColorStop(0.8, 'rgba(244, 210, 160, 0.22)');
        grad.addColorStop(1, 'rgba(244, 210, 160, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.x * width, pt.y * height, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Subject Plane
      const drawSubject = (sctx: CanvasRenderingContext2D) => {
        sctx.save();
        sctx.translate(width * 0.5, height * 0.86);
        const sScale = Math.max(0.4, Math.min(1.85, distanceScale * (0.62 + fovZoom * 0.4)));
        sctx.scale(sScale, sScale);

        if (settings.subjectType === 'portrait') {
          const coatGrad = sctx.createLinearGradient(-40, -290, 50, 0);
          coatGrad.addColorStop(0, '#3a3732');
          coatGrad.addColorStop(1, '#1b1a17');
          sctx.fillStyle = coatGrad;

          sctx.beginPath();
          sctx.arc(0, -246, 36, 0, Math.PI * 2);
          sctx.fill();

          // Warm window rim highlight
          sctx.strokeStyle = 'rgba(244, 222, 188, 0.55)';
          sctx.lineWidth = 2;
          sctx.beginPath();
          sctx.arc(0, -246, 36, Math.PI * 0.85, Math.PI * 1.45);
          sctx.stroke();

          sctx.beginPath();
          sctx.moveTo(-64, 0);
          sctx.lineTo(-52, -178);
          sctx.quadraticCurveTo(0, -214, 52, -178);
          sctx.lineTo(64, 0);
          sctx.closePath();
          sctx.fill();
        } else {
          // Forest trail birch trunk & granite landmark
          sctx.fillStyle = '#d7d1c5';
          sctx.fillRect(-24, -310, 48, 310);
          sctx.fillStyle = '#38342e';
          for (let y = -280; y < -20; y += 44) {
            sctx.fillRect(-20, y, 22, 5);
            sctx.fillRect(4, y + 18, 16, 4);
          }
          sctx.fillStyle = '#2d332c';
          sctx.beginPath();
          sctx.moveTo(-95, 0);
          sctx.lineTo(-42, -55);
          sctx.lineTo(75, -42);
          sctx.lineTo(110, 0);
          sctx.closePath();
          sctx.fill();
        }
        sctx.restore();
      };

      drawBlurred(ctx, width, height, blurProfile.subjectBlurPx, drawSubject);

      // Foreground frame edge
      const drawFg = (fctx: CanvasRenderingContext2D) => {
        fctx.fillStyle = 'rgba(18, 18, 16, 0.85)';
        fctx.beginPath();
        fctx.moveTo(0, height * 0.88);
        fctx.quadraticCurveTo(width * 0.28, height * 0.84, width * 0.45, height);
        fctx.lineTo(0, height);
        fctx.closePath();
        fctx.fill();
      };

      drawBlurred(ctx, width, height, blurProfile.foregroundBlurPx, drawFg);
    }

    // Subtle Kelvin & Exposure compensation
    const kDelta = settings.exposure.lightColorK - 5500;
    if (Math.abs(kDelta) > 150) {
      ctx.save();
      ctx.globalCompositeOperation = 'color';
      ctx.fillStyle =
        kDelta < 0
          ? `rgba(240, 164, 82, ${Math.min(0.22, Math.abs(kDelta) / 10000)})`
          : `rgba(118, 174, 240, ${Math.min(0.22, Math.abs(kDelta) / 10000)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    if (Math.abs(exposureSummary.exposureDeltaEv) > 0.2) {
      ctx.save();
      ctx.fillStyle =
        exposureSummary.exposureDeltaEv > 0
          ? `rgba(250, 246, 238, ${Math.min(0.45, exposureSummary.exposureDeltaEv * 0.12)})`
          : `rgba(10, 10, 9, ${Math.min(0.68, Math.abs(exposureSummary.exposureDeltaEv) * 0.16)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 240, 232, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(width / 3, 0);
      ctx.lineTo(width / 3, height);
      ctx.moveTo((width * 2) / 3, 0);
      ctx.lineTo((width * 2) / 3, height);
      ctx.moveTo(0, height / 3);
      ctx.lineTo(width, height / 3);
      ctx.moveTo(0, (height * 2) / 3);
      ctx.lineTo(width, (height * 2) / 3);
      ctx.stroke();
      ctx.restore();
    }
  }, [
    settings,
    result,
    blurProfile,
    exposureSummary.exposureDeltaEv,
    sensor.cropFactor,
    subjectSpec,
    compact,
    showGrid,
    imagesLoadedTick,
  ]);

  return (
    <div className="border border-white/15 bg-[#121210]">
      {/* Studio Viewfinder Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5 text-[11px]">
        <div className="flex items-center gap-3">
          <span
            className={`font-mono-tech uppercase tracking-wider ${
              blurProfile.isSubjectSharp ? 'text-[#a3b899]' : 'text-[#df8654]'
            }`}
          >
            {blurProfile.focusZoneLabel}
          </span>
          <span className="hidden sm:inline font-mono-tech text-[#a8a399]">
            {formatAperture(settings.aperture)} · {settings.focalLengthMm}mm
            {sensor.cropFactor !== 1
              ? ` (${Math.round(result.equivalentFocalLengthMm)}mm eq.)`
              : ''}{' '}
            · Focus {formatDistance(settings.focusDistanceM)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowGrid((g) => !g)}
          className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider transition ${
            showGrid
              ? 'border-[#f4f0e8]/40 text-[#f4f0e8]'
              : 'border-white/15 text-[#a8a399] hover:text-[#f4f0e8]'
          }`}
        >
          <Grid3X3 className="h-3 w-3" />
          Grid
        </button>
      </div>

      {/* Photographic Plate */}
      <div className="relative aspect-[16/10] w-full bg-[#10100e]">
        <canvas
          ref={canvasRef}
          className="h-full w-full object-cover"
          aria-label={`Interactive optical preview of ${subjectSpec.label} at ${formatAperture(settings.aperture)}, ${settings.focalLengthMm}mm`}
        />
      </div>

      {/* Restrained Technical Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-2 font-mono-tech text-[11px] text-[#a8a399]">
        <span>
          {subjectSpec.label} · {sensor.shortName} ({result.isValid ? result.horizontalFovDeg.toFixed(1) : '—'}° FOV)
        </span>
        <span>
          Blur: FG {blurProfile.foregroundBlurPx.toFixed(1)}px · Subject{' '}
          {blurProfile.subjectBlurPx.toFixed(1)}px · BG {blurProfile.backgroundBlurPx.toFixed(1)}px
        </span>
      </div>
    </div>
  );
};
