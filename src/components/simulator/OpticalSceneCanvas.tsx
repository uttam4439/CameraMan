import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Grid3X3, Sparkles } from 'lucide-react';
import type {
  CameraSettings,
  DepthOfFieldResult,
  SceneId,
} from '../../types/photography';
import { deriveOpticalBlurProfile } from '../../engine/depthOfField';
import { formatAperture, formatDistance } from '../../engine/unitConversion';
import { SENSORS } from '../../data/sensors';

interface OpticalSceneCanvasProps {
  settings: CameraSettings;
  result: DepthOfFieldResult;
  compact?: boolean;
  onSceneChange?: (sceneId: SceneId) => void;
  showSceneSelector?: boolean;
}

const SCENE_OPTIONS: { id: SceneId; label: string }[] = [
  { id: 'studio-portrait', label: 'Studio Still Life' },
  { id: 'autumn-avenue', label: 'Golden Boulevard' },
  { id: 'alpine-overlook', label: 'Alpine Horizon' },
];

interface BokehPoint {
  x: number;
  y: number;
  baseRadius: number;
  hue: string;
  alpha: number;
}

const BOKEH_MAPS: Record<SceneId, BokehPoint[]> = {
  'studio-portrait': [
    { x: 0.14, y: 0.24, baseRadius: 8, hue: '255, 196, 118', alpha: 0.8 },
    { x: 0.24, y: 0.16, baseRadius: 5, hue: '245, 160, 75', alpha: 0.6 },
    { x: 0.72, y: 0.22, baseRadius: 9, hue: '255, 208, 140', alpha: 0.85 },
    { x: 0.84, y: 0.34, baseRadius: 7, hue: '229, 138, 51', alpha: 0.7 },
    { x: 0.62, y: 0.42, baseRadius: 5, hue: '255, 224, 178', alpha: 0.5 },
    { x: 0.18, y: 0.48, baseRadius: 6, hue: '242, 165, 92', alpha: 0.55 },
    { x: 0.89, y: 0.18, baseRadius: 5, hue: '255, 210, 145', alpha: 0.6 },
  ],
  'autumn-avenue': [
    { x: 0.12, y: 0.28, baseRadius: 7, hue: '255, 200, 120', alpha: 0.85 },
    { x: 0.28, y: 0.33, baseRadius: 6, hue: '255, 178, 92', alpha: 0.75 },
    { x: 0.38, y: 0.36, baseRadius: 4, hue: '255, 215, 150', alpha: 0.6 },
    { x: 0.66, y: 0.35, baseRadius: 5, hue: '255, 190, 108', alpha: 0.7 },
    { x: 0.78, y: 0.30, baseRadius: 7, hue: '245, 162, 78', alpha: 0.85 },
    { x: 0.90, y: 0.24, baseRadius: 8, hue: '255, 212, 142', alpha: 0.8 },
    { x: 0.54, y: 0.22, baseRadius: 4, hue: '255, 232, 185', alpha: 0.45 },
  ],
  'alpine-overlook': [
    { x: 0.22, y: 0.52, baseRadius: 4, hue: '255, 205, 135', alpha: 0.75 },
    { x: 0.36, y: 0.56, baseRadius: 3.5, hue: '255, 182, 95', alpha: 0.7 },
    { x: 0.69, y: 0.54, baseRadius: 4, hue: '255, 210, 140', alpha: 0.75 },
    { x: 0.81, y: 0.49, baseRadius: 5, hue: '255, 175, 85', alpha: 0.65 },
    { x: 0.76, y: 0.16, baseRadius: 6, hue: '246, 236, 212', alpha: 0.55 },
  ],
};

function drawWithBlur(
  targetCtx: CanvasRenderingContext2D,
  width: number,
  height: number,
  blurPx: number,
  drawFn: (ctx: CanvasRenderingContext2D) => void
) {
  const offscreen = document.createElement('canvas');
  const pad = Math.ceil(blurPx * 2.5);
  offscreen.width = width + pad * 2;
  offscreen.height = height + pad * 2;
  const octx = offscreen.getContext('2d');
  if (!octx) return;

  octx.save();
  octx.translate(pad, pad);
  drawFn(octx);
  octx.restore();

  targetCtx.save();
  if (blurPx > 0.25 && 'filter' in targetCtx) {
    targetCtx.filter = `blur(${blurPx.toFixed(2)}px)`;
  }
  targetCtx.drawImage(offscreen, -pad, -pad);
  targetCtx.restore();
}

export const OpticalSceneCanvas: React.FC<OpticalSceneCanvasProps> = ({
  settings,
  result,
  compact = false,
  onSceneChange,
  showSceneSelector = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showPeaking, setShowPeaking] = useState(false);

  const blurProfile = useMemo(
    () => deriveOpticalBlurProfile(settings, result),
    [settings, result]
  );

  const sensor = SENSORS[settings.sensorId];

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

    // Optical framing scale from equivalent focal length (normalized around 50mm = 1.0x)
    const eqFocal = result.isValid
      ? result.equivalentFocalLengthMm
      : settings.focalLengthMm * sensor.cropFactor;
    const fovZoom = Math.max(0.56, Math.min(2.35, Math.pow(eqFocal / 50, 0.58)));

    // Background compression increases slightly faster with telephoto lenses
    const bgZoom = 0.92 + (fovZoom - 0.56) * 0.45;

    // Subject scale combines distance (1/d) and focal length magnification
    const distanceFactor = Math.max(
      0.34,
      Math.min(1.85, 3.0 / Math.max(0.5, settings.subjectDistanceM))
    );
    const subjectScale = Math.max(
      0.32,
      Math.min(1.95, distanceFactor * (0.65 + fovZoom * 0.42))
    );

    const drawBackground = (bctx: CanvasRenderingContext2D) => {
      if (settings.sceneId === 'studio-portrait') {
        const bgGrad = bctx.createLinearGradient(0, 0, 0, height);
        bgGrad.addColorStop(0, '#141318');
        bgGrad.addColorStop(0.65, '#1d1917');
        bgGrad.addColorStop(1, '#100e0d');
        bctx.fillStyle = bgGrad;
        bctx.fillRect(-60, -60, width + 120, height + 120);

        bctx.save();
        bctx.translate(width / 2, height * 0.46);
        bctx.scale(bgZoom, bgZoom);
        bctx.translate(-width / 2, -height * 0.46);

        // Architectural studio shelving & warm ambient wall wash
        const glow = bctx.createRadialGradient(
          width * 0.52,
          height * 0.34,
          20,
          width * 0.52,
          height * 0.34,
          440
        );
        glow.addColorStop(0, 'rgba(229, 138, 51, 0.19)');
        glow.addColorStop(0.5, 'rgba(130, 82, 42, 0.08)');
        glow.addColorStop(1, 'rgba(12, 12, 14, 0)');
        bctx.fillStyle = glow;
        bctx.fillRect(0, 0, width, height);

        // Studio vertical ribs
        bctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
        for (let x = 90; x < width; x += 120) {
          bctx.fillRect(x, 40, 14, height * 0.62);
        }
        bctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        bctx.fillRect(80, height * 0.56, width - 160, 8);
        bctx.restore();
      } else if (settings.sceneId === 'autumn-avenue') {
        const sky = bctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#192130');
        sky.addColorStop(0.45, '#47312e');
        sky.addColorStop(0.75, '#7e4a2b');
        sky.addColorStop(1, '#18161a');
        bctx.fillStyle = sky;
        bctx.fillRect(-60, -60, width + 120, height + 120);

        bctx.save();
        bctx.translate(width / 2, height * 0.55);
        bctx.scale(bgZoom, bgZoom);
        bctx.translate(-width / 2, -height * 0.55);

        // Distant sunset haze
        const sun = bctx.createRadialGradient(
          width * 0.5,
          height * 0.45,
          10,
          width * 0.5,
          height * 0.45,
          360
        );
        sun.addColorStop(0, 'rgba(255, 194, 112, 0.42)');
        sun.addColorStop(0.55, 'rgba(229, 128, 52, 0.14)');
        sun.addColorStop(1, 'rgba(24, 22, 26, 0)');
        bctx.fillStyle = sun;
        bctx.fillRect(0, 0, width, height);

        // Avenue horizon & perspective road
        bctx.fillStyle = '#1f1c20';
        bctx.beginPath();
        bctx.moveTo(width * 0.44, height * 0.58);
        bctx.lineTo(width * 0.56, height * 0.58);
        bctx.lineTo(width * 0.96, height);
        bctx.lineTo(width * 0.04, height);
        bctx.closePath();
        bctx.fill();

        // Distant canopy silhouettes
        bctx.fillStyle = '#281d1c';
        bctx.beginPath();
        bctx.arc(width * 0.18, height * 0.32, 130, 0, Math.PI * 2);
        bctx.arc(width * 0.82, height * 0.30, 145, 0, Math.PI * 2);
        bctx.fill();
        bctx.restore();
      } else {
        // Alpine overlook
        const sky = bctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#0f1726');
        sky.addColorStop(0.5, '#2b394f');
        sky.addColorStop(0.75, '#7e5c4a');
        sky.addColorStop(1, '#151921');
        bctx.fillStyle = sky;
        bctx.fillRect(-60, -60, width + 120, height + 120);

        bctx.save();
        bctx.translate(width / 2, height * 0.56);
        bctx.scale(bgZoom, bgZoom);
        bctx.translate(-width / 2, -height * 0.56);

        // Distant snow-dusted mountain range
        bctx.fillStyle = '#222b3a';
        bctx.beginPath();
        bctx.moveTo(0, height * 0.65);
        bctx.lineTo(width * 0.18, height * 0.36);
        bctx.lineTo(width * 0.34, height * 0.49);
        bctx.lineTo(width * 0.52, height * 0.28);
        bctx.lineTo(width * 0.71, height * 0.47);
        bctx.lineTo(width * 0.88, height * 0.32);
        bctx.lineTo(width, height * 0.52);
        bctx.lineTo(width, height);
        bctx.lineTo(0, height);
        bctx.closePath();
        bctx.fill();

        // Warm ridge highlights
        bctx.strokeStyle = 'rgba(246, 200, 145, 0.38)';
        bctx.lineWidth = 2.5;
        bctx.beginPath();
        bctx.moveTo(width * 0.18, height * 0.36);
        bctx.lineTo(width * 0.34, height * 0.49);
        bctx.moveTo(width * 0.52, height * 0.28);
        bctx.lineTo(width * 0.71, height * 0.47);
        bctx.moveTo(width * 0.88, height * 0.32);
        bctx.lineTo(width, height * 0.52);
        bctx.stroke();
        bctx.restore();
      }
    };

    // 1. Background Plane + Specular Bokeh Discs
    drawWithBlur(ctx, width, height, blurProfile.backgroundBlurPx * 0.7, drawBackground);

    // Draw optical bokeh highlights directly at their physical blur radius
    const bokehPoints = BOKEH_MAPS[settings.sceneId];
    const bokehRadius = Math.max(
      2.5,
      blurProfile.bokehDiameterPx * (0.45 + bgZoom * 0.22)
    );
    ctx.save();
    ctx.translate(width / 2, height * 0.48);
    ctx.scale(bgZoom, bgZoom);
    ctx.translate(-width / 2, -height * 0.48);
    for (const pt of bokehPoints) {
      const cx = pt.x * width;
      const cy = pt.y * height;
      const r = Math.max(pt.baseRadius * 0.65, bokehRadius * (pt.baseRadius / 6.5));
      const grad = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
      const softness = Math.min(1, blurProfile.backgroundBlurPx / 8);
      grad.addColorStop(0, `rgba(${pt.hue}, ${pt.alpha * (0.85 - softness * 0.35)})`);
      grad.addColorStop(0.76, `rgba(${pt.hue}, ${pt.alpha * (0.42 + softness * 0.2)})`);
      grad.addColorStop(0.94, `rgba(${pt.hue}, ${pt.alpha * 0.55})`);
      grad.addColorStop(1, `rgba(${pt.hue}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Midground Plane
    const drawMidground = (mctx: CanvasRenderingContext2D) => {
      mctx.save();
      mctx.translate(width / 2, height * 0.58);
      mctx.scale(0.85 + (fovZoom - 0.6) * 0.55, 0.85 + (fovZoom - 0.6) * 0.55);
      mctx.translate(-width / 2, -height * 0.58);

      if (settings.sceneId === 'studio-portrait') {
        // Studio softbox stand & mid-room pedestal
        mctx.fillStyle = '#252329';
        mctx.fillRect(width * 0.16, height * 0.36, 16, height * 0.45);
        mctx.fillRect(width * 0.79, height * 0.32, 18, height * 0.49);
        // Table surface horizon
        const tableGrad = mctx.createLinearGradient(0, height * 0.7, 0, height);
        tableGrad.addColorStop(0, '#2a221d');
        tableGrad.addColorStop(1, '#120f0d');
        mctx.fillStyle = tableGrad;
        mctx.fillRect(0, height * 0.7, width, height * 0.3);
      } else if (settings.sceneId === 'autumn-avenue') {
        // Midground receding tree trunks & iron lampposts
        const trunks = [0.22, 0.34, 0.67, 0.79];
        mctx.fillStyle = '#201a19';
        trunks.forEach((tx, idx) => {
          const w = idx === 0 || idx === 3 ? 22 : 12;
          mctx.fillRect(width * tx - w / 2, height * 0.22, w, height * 0.58);
        });
      } else {
        // Midground pine ridge
        mctx.fillStyle = '#18212b';
        mctx.beginPath();
        mctx.moveTo(0, height * 0.72);
        for (let x = 0; x <= width; x += 28) {
          const spike = Math.sin(x * 0.13) * 18 + Math.cos(x * 0.05) * 12;
          mctx.lineTo(x, height * 0.61 - Math.abs(spike));
        }
        mctx.lineTo(width, height);
        mctx.lineTo(0, height);
        mctx.closePath();
        mctx.fill();
      }
      mctx.restore();
    };

    drawWithBlur(ctx, width, height, blurProfile.midgroundBlurPx, drawMidground);

    // 3. Hero Subject Plane (placed at subjectDistanceM)
    const drawSubject = (sctx: CanvasRenderingContext2D) => {
      const anchorY = height * 0.77;
      sctx.save();
      sctx.translate(width * 0.5, anchorY);
      sctx.scale(subjectScale, subjectScale);

      if (settings.sceneId === 'studio-portrait') {
        // Tactile precision rangefinder camera + brass lens + glass prism on pedestal
        // Pedestal top shadow
        sctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        sctx.beginPath();
        sctx.ellipse(0, 12, 130, 16, 0, 0, Math.PI * 2);
        sctx.fill();

        // Camera body
        sctx.fillStyle = '#1e1f24';
        sctx.strokeStyle = '#7b7770';
        sctx.lineWidth = 2;
        sctx.beginPath();
        sctx.roundRect(-105, -135, 210, 138, 12);
        sctx.fill();
        sctx.stroke();

        // Top silver plate
        const plateGrad = sctx.createLinearGradient(-105, -135, 105, -96);
        plateGrad.addColorStop(0, '#d7d3cb');
        plateGrad.addColorStop(0.5, '#f2efe8');
        plateGrad.addColorStop(1, '#9d988f');
        sctx.fillStyle = plateGrad;
        sctx.beginPath();
        sctx.roundRect(-105, -135, 210, 40, [12, 12, 2, 2]);
        sctx.fill();

        // Leatherette texture band
        sctx.fillStyle = '#151519';
        sctx.fillRect(-103, -93, 206, 86);

        // Shutter dial & hot shoe
        sctx.fillStyle = '#b9b4ab';
        sctx.fillRect(-65, -150, 34, 15);
        sctx.fillRect(50, -148, 28, 13);
        sctx.fillStyle = '#e58a33';
        sctx.beginPath();
        sctx.arc(82, -115, 6, 0, Math.PI * 2);
        sctx.fill();

        // Viewfinder window
        sctx.fillStyle = '#0d1420';
        sctx.strokeStyle = '#474540';
        sctx.lineWidth = 2;
        sctx.fillRect(-75, -124, 34, 20);
        sctx.strokeRect(-75, -124, 34, 20);

        // Precision lens barrel
        sctx.fillStyle = '#25262c';
        sctx.beginPath();
        sctx.arc(10, -52, 58, 0, Math.PI * 2);
        sctx.fill();

        sctx.strokeStyle = '#d5cfc4';
        sctx.lineWidth = 3;
        sctx.beginPath();
        sctx.arc(10, -52, 52, 0, Math.PI * 2);
        sctx.stroke();

        // Amber focus distance ring markings
        sctx.strokeStyle = '#e58a33';
        sctx.lineWidth = 2;
        sctx.setLineDash([3, 5]);
        sctx.beginPath();
        sctx.arc(10, -52, 44, -Math.PI * 0.85, -Math.PI * 0.15);
        sctx.stroke();
        sctx.setLineDash([]);

        // Glass optics & inner reflection
        const glassGrad = sctx.createRadialGradient(-2, -64, 4, 10, -52, 36);
        glassGrad.addColorStop(0, '#5a82a6');
        glassGrad.addColorStop(0.55, '#192638');
        glassGrad.addColorStop(1, '#090b10');
        sctx.fillStyle = glassGrad;
        sctx.beginPath();
        sctx.arc(10, -52, 34, 0, Math.PI * 2);
        sctx.fill();

        // Iris blades hint inside lens
        sctx.strokeStyle = 'rgba(246, 243, 236, 0.25)';
        sctx.lineWidth = 1.5;
        sctx.beginPath();
        sctx.arc(10, -52, Math.max(5, 28 - settings.aperture * 1.05), 0, Math.PI * 2);
        sctx.stroke();

        // Crisp specular catchlight on glass
        sctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        sctx.beginPath();
        sctx.ellipse(-2, -65, 7, 3.5, -0.6, 0, Math.PI * 2);
        sctx.fill();
      } else if (settings.sceneId === 'autumn-avenue') {
        // Classic photographer / street lantern + brass bench subject
        sctx.fillStyle = 'rgba(0,0,0,0.4)';
        sctx.beginPath();
        sctx.ellipse(0, 8, 95, 14, 0, 0, Math.PI * 2);
        sctx.fill();

        // Vintage street lantern post
        sctx.fillStyle = '#181a1f';
        sctx.fillRect(-7, -230, 14, 232);
        sctx.fillRect(-20, -14, 40, 16);

        // Lantern housing
        sctx.strokeStyle = '#d4a36a';
        sctx.lineWidth = 2.5;
        sctx.fillStyle = '#25201d';
        sctx.beginPath();
        sctx.moveTo(-26, -230);
        sctx.lineTo(26, -230);
        sctx.lineTo(19, -278);
        sctx.lineTo(-19, -278);
        sctx.closePath();
        sctx.fill();
        sctx.stroke();

        // Warm filament glow inside lantern
        const filament = sctx.createRadialGradient(0, -254, 2, 0, -254, 30);
        filament.addColorStop(0, '#fff7e6');
        filament.addColorStop(0.45, '#f29f46');
        filament.addColorStop(1, 'rgba(229, 138, 51, 0)');
        sctx.fillStyle = filament;
        sctx.beginPath();
        sctx.arc(0, -254, 30, 0, Math.PI * 2);
        sctx.fill();

        // Crisp detail rings on post
        sctx.fillStyle = '#e58a33';
        sctx.fillRect(-10, -155, 20, 4);
        sctx.fillRect(-10, -85, 20, 4);

        // Companion wooden bollard / milestone with crisp engraved plaque
        sctx.fillStyle = '#2f2925';
        sctx.beginPath();
        sctx.roundRect(45, -110, 46, 112, [10, 10, 0, 0]);
        sctx.fill();
        sctx.strokeStyle = '#e58a33';
        sctx.lineWidth = 1.5;
        sctx.strokeRect(53, -92, 30, 22);
      } else {
        // Alpine overlook: Expedition tripod & rangefinder on granite outcrop
        // Granite rock platform
        sctx.fillStyle = '#252a33';
        sctx.beginPath();
        sctx.moveTo(-125, 25);
        sctx.lineTo(-75, -25);
        sctx.lineTo(75, -22);
        sctx.lineTo(130, 25);
        sctx.closePath();
        sctx.fill();

        // Tripod legs
        sctx.strokeStyle = '#b9b4ab';
        sctx.lineWidth = 4.5;
        sctx.lineCap = 'round';
        sctx.beginPath();
        sctx.moveTo(0, -152);
        sctx.lineTo(-65, -10);
        sctx.moveTo(0, -152);
        sctx.lineTo(68, -8);
        sctx.moveTo(0, -152);
        sctx.lineTo(2, -16);
        sctx.stroke();

        // Camera atop tripod
        sctx.fillStyle = '#14161b';
        sctx.strokeStyle = '#e58a33';
        sctx.lineWidth = 2;
        sctx.beginPath();
        sctx.roundRect(-34, -196, 68, 42, 6);
        sctx.fill();
        sctx.stroke();

        // Lens barrel pointing into landscape
        sctx.fillStyle = '#2d313b';
        sctx.beginPath();
        sctx.arc(0, -175, 16, 0, Math.PI * 2);
        sctx.fill();
        sctx.fillStyle = '#5a82a6';
        sctx.beginPath();
        sctx.arc(0, -175, 9, 0, Math.PI * 2);
        sctx.fill();

        // Alpine trail sign marker
        sctx.fillStyle = '#38302a';
        sctx.fillRect(-102, -120, 10, 100);
        sctx.fillStyle = '#e58a33';
        sctx.beginPath();
        sctx.moveTo(-110, -118);
        sctx.lineTo(-52, -118);
        sctx.lineTo(-42, -108);
        sctx.lineTo(-52, -98);
        sctx.lineTo(-110, -98);
        sctx.closePath();
        sctx.fill();
      }

      // Optional Focus Peaking shimmer around subject when sharp
      if (showPeaking && blurProfile.isSubjectSharp) {
        sctx.strokeStyle = 'rgba(229, 138, 51, 0.85)';
        sctx.lineWidth = 1.6;
        sctx.setLineDash([4, 4]);
        sctx.strokeRect(-115, -210, 230, 225);
        sctx.setLineDash([]);
      }

      sctx.restore();
    };

    drawWithBlur(ctx, width, height, blurProfile.subjectBlurPx, drawSubject);

    // 4. Foreground Plane (elements closest to lens)
    const drawForeground = (fctx: CanvasRenderingContext2D) => {
      fctx.save();
      if (settings.sceneId === 'studio-portrait') {
        // Out-of-focus foreground table edge + studio loupe silhouette bottom-left
        fctx.fillStyle = '#0d0b0a';
        fctx.beginPath();
        fctx.moveTo(0, height * 0.88);
        fctx.quadraticCurveTo(width * 0.25, height * 0.85, width * 0.42, height);
        fctx.lineTo(0, height);
        fctx.closePath();
        fctx.fill();

        // Foreground brass prism edge on right
        fctx.fillStyle = '#2d231b';
        fctx.beginPath();
        fctx.moveTo(width * 0.82, height);
        fctx.lineTo(width * 0.91, height * 0.72);
        fctx.lineTo(width, height * 0.68);
        fctx.lineTo(width, height);
        fctx.closePath();
        fctx.fill();
      } else if (settings.sceneId === 'autumn-avenue') {
        // Foreground autumn foliage framing bottom corners
        fctx.fillStyle = '#3d2015';
        fctx.beginPath();
        fctx.ellipse(width * 0.08, height * 0.92, 110, 55, -0.35, 0, Math.PI * 2);
        fctx.ellipse(width * 0.92, height * 0.88, 120, 62, 0.3, 0, Math.PI * 2);
        fctx.fill();

        fctx.fillStyle = '#733818';
        fctx.beginPath();
        fctx.ellipse(width * 0.14, height * 0.84, 52, 26, -0.5, 0, Math.PI * 2);
        fctx.ellipse(width * 0.86, height * 0.81, 48, 24, 0.4, 0, Math.PI * 2);
        fctx.fill();
      } else {
        // Alpine foreground grass & granite lip
        fctx.fillStyle = '#111419';
        fctx.beginPath();
        fctx.moveTo(0, height * 0.87);
        fctx.lineTo(width * 0.24, height * 0.89);
        fctx.lineTo(width * 0.32, height);
        fctx.lineTo(0, height);
        fctx.closePath();
        fctx.fill();

        fctx.strokeStyle = '#2a3028';
        fctx.lineWidth = 4;
        for (let i = 0; i < 8; i++) {
          const gx = 32 + i * 24;
          fctx.beginPath();
          fctx.moveTo(gx, height);
          fctx.quadraticCurveTo(gx + 10, height - 55, gx + 22, height - 92 - (i % 3) * 18);
          fctx.stroke();
        }
      }
      fctx.restore();
    };

    drawWithBlur(ctx, width, height, blurProfile.foregroundBlurPx, drawForeground);

    // 5. Subtle Viewfinder Rule-of-Thirds & Focus Reticle
    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(246, 243, 236, 0.10)';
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

      // Center AF bracket
      const cx = width / 2;
      const cy = height * 0.56;
      const b = 18;
      ctx.strokeStyle = blurProfile.isSubjectSharp
        ? 'rgba(229, 138, 51, 0.78)'
        : 'rgba(246, 243, 236, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - b, cy - b + 6);
      ctx.lineTo(cx - b, cy - b);
      ctx.lineTo(cx - b + 6, cy - b);
      ctx.moveTo(cx + b - 6, cy - b);
      ctx.lineTo(cx + b, cy - b);
      ctx.lineTo(cx + b, cy - b + 6);
      ctx.moveTo(cx - b, cy + b - 6);
      ctx.lineTo(cx - b, cy + b);
      ctx.lineTo(cx - b + 6, cy + b);
      ctx.moveTo(cx + b - 6, cy + b);
      ctx.lineTo(cx + b, cy + b);
      ctx.lineTo(cx + b, cy + b - 6);
      ctx.stroke();
      ctx.restore();
    }
  }, [settings, result, blurProfile, sensor.cropFactor, compact, showGrid, showPeaking]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0d] shadow-2xl">
      {/* Top EVF Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#121216]/90 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium ${
              blurProfile.isSubjectSharp
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25'
                : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                blurProfile.isSubjectSharp ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {blurProfile.focusZoneLabel}
          </span>
          <span className="hidden sm:inline font-mono-tabular text-[#a6a39d]">
            {formatAperture(settings.aperture)} · {settings.focalLengthMm}mm
            {sensor.cropFactor !== 1
              ? ` (${Math.round(result.equivalentFocalLengthMm)}mm eq.)`
              : ''}{' '}
            · Focus {formatDistance(settings.focusDistanceM)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {showSceneSelector && onSceneChange && (
            <div className="hidden md:flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5 mr-1">
              {SCENE_OPTIONS.map((scene) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => onSceneChange(scene.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    settings.sceneId === scene.id
                      ? 'bg-[#e58a33] text-[#0c0c0e]'
                      : 'text-[#a6a39d] hover:text-white'
                  }`}
                >
                  {scene.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowPeaking((p) => !p)}
            title="Toggle Focus Peaking indicator"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] transition-colors ${
              showPeaking
                ? 'border-[#e58a33]/60 bg-[#e58a33]/15 text-[#f7b26b]'
                : 'border-white/10 bg-white/5 text-[#a6a39d] hover:text-white'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span className="hidden sm:inline">Peaking</span>
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            title="Toggle Viewfinder Grid"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] transition-colors ${
              showGrid
                ? 'border-white/25 bg-white/10 text-white'
                : 'border-white/10 bg-white/5 text-[#a6a39d] hover:text-white'
            }`}
          >
            <Grid3X3 className="h-3 w-3" />
            <span className="hidden sm:inline">Grid</span>
          </button>
        </div>
      </div>

      {/* Mobile Scene Selector */}
      {showSceneSelector && onSceneChange && (
        <div className="flex md:hidden items-center gap-1 border-b border-white/10 bg-[#101013] px-3 py-2 overflow-x-auto">
          {SCENE_OPTIONS.map((scene) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => onSceneChange(scene.id)}
              className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                settings.sceneId === scene.id
                  ? 'bg-[#e58a33] text-[#0c0c0e]'
                  : 'bg-white/5 text-[#a6a39d]'
              }`}
            >
              {scene.label}
            </button>
          ))}
        </div>
      )}

      {/* Canvas Viewport */}
      <div className="relative aspect-[16/10] w-full bg-[#09090b]">
        <canvas
          ref={canvasRef}
          className="h-full w-full object-cover"
          aria-label={`Interactive optical preview at ${formatAperture(settings.aperture)}, ${settings.focalLengthMm}mm, focused at ${formatDistance(settings.focusDistanceM)}`}
        />

        {/* Subtle bottom-left optical transparency caption */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/65 px-2.5 py-1 text-[11px] text-[#c7c3ba] backdrop-blur-md">
            <Eye className="h-3.5 w-3.5 text-[#e58a33]" />
            <span>
              Illustrative multi-plane optical blur · FG{' '}
              <strong className="font-mono-tabular text-white">
                {blurProfile.foregroundBlurPx.toFixed(1)}px
              </strong>{' '}
              · Subject{' '}
              <strong className="font-mono-tabular text-white">
                {blurProfile.subjectBlurPx.toFixed(1)}px
              </strong>{' '}
              · BG{' '}
              <strong className="font-mono-tabular text-white">
                {blurProfile.backgroundBlurPx.toFixed(1)}px
              </strong>
            </span>
          </div>

          <div className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/65 px-2.5 py-1 text-[11px] font-mono-tabular text-[#d9d5cc] backdrop-blur-md">
            <span>FOV {result.isValid ? result.horizontalFovDeg.toFixed(1) : '—'}°</span>
            <span className="text-white/25">|</span>
            <span>{sensor.shortName}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
