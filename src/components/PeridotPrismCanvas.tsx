import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  DedicationInscription,
  PrismConfig,
  SOURCE_CORE_IMAGE_PATH,
  TWIN_PALETTES,
  computeBirefringence,
  degToRad,
  generateMandalaPetals,
} from '../utils/prismOptics';

export interface PeridotPrismCanvasHandle {
  exportKeepsakePng: () => string | null;
  nudgeRotationDeg: (deltaDeg: number) => void;
  triggerPulse: () => void;
}

interface PeridotPrismCanvasProps {
  config: PrismConfig;
  isPlaying: boolean;
  inscription: DedicationInscription;
}

interface PulseWave {
  bornMs: number;
  durationMs: number;
}

function drawPrismMandalaScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: PrismConfig,
  phaseRad: number,
  coreImg: CanvasImageSource | null,
  pulses: PulseWave[],
  nowMs: number,
  stampInscription?: DedicationInscription,
) {
  const cx = width / 2;
  const cy = stampInscription ? height * 0.465 : height / 2;
  const minDim = Math.min(width, stampInscription ? height * 0.88 : height);
  const outerRadius = minDim * 0.42;
  const palette = TWIN_PALETTES[config.paletteId];
  const metrics = computeBirefringence(config);
  const petals = generateMandalaPetals(config, outerRadius, phaseRad);

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // 1. Deep nocturnal celestial canvas matching attached light-core reference
  const bgGrad = ctx.createRadialGradient(cx, cy, minDim * 0.03, cx, cy, minDim * 0.72);
  bgGrad.addColorStop(0, '#13203D');
  bgGrad.addColorStop(0.38, '#0B1328');
  bgGrad.addColorStop(0.75, '#070B18');
  bgGrad.addColorStop(1, '#040711');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Embed attached luminous core halo behind crystal facets when enabled (feathered circular mask)
  if (config.embedSourceCore && coreImg) {
    const imgSize = outerRadius * 1.32;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.85;
    ctx.drawImage(coreImg, cx - imgSize / 2, cy - imgSize / 2, imgSize, imgSize);
    ctx.restore();
  }

  // 3. Subtle Newtonian protractor rings & degree ticks
  ctx.save();
  ctx.translate(cx, cy);
  const ringRadii = [outerRadius * 0.36, outerRadius * 0.64, outerRadius * 0.92, outerRadius * 1.04];
  ringRadii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? 'rgba(186, 230, 253, 0.13)' : 'rgba(250, 204, 21, 0.12)';
    ctx.lineWidth = idx === 3 ? 1.25 : 0.9;
    if (idx === 1) {
      ctx.setLineDash([3, 6]);
    } else {
      ctx.setLineDash([]);
    }
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Fine degree ticks around outer optical ring
  const tickRing = outerRadius * 1.04;
  for (let d = 0; d < 72; d++) {
    const a = (d * Math.PI * 2) / 72;
    const inner = d % 6 === 0 ? tickRing - 8 : tickRing - 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * tickRing, Math.sin(a) * tickRing);
    ctx.strokeStyle =
      d % 6 === 0 ? 'rgba(224, 242, 254, 0.28)' : 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = d % 6 === 0 ? 1.2 : 0.8;
    ctx.stroke();
  }

  // 4. Interactive harmonic pulse waves
  for (const pulse of pulses) {
    const elapsed = nowMs - pulse.bornMs;
    if (elapsed >= 0 && elapsed <= pulse.durationMs) {
      const t = elapsed / pulse.durationMs;
      const ease = 1 - Math.pow(1 - t, 3);
      const r = outerRadius * (0.14 + ease * 0.96);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - t) * 0.45})`;
      ctx.lineWidth = 2.2 * (1 - t * 0.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - t) * 0.48})`;
      ctx.lineWidth = 1.8 * (1 - t * 0.5);
      ctx.stroke();
    }
  }

  // 5. Additive Twin Birefringent Mandala Petals (Blue Extraordinary & Yellow Ordinary)
  ctx.globalCompositeOperation = 'lighter';

  // Secondary harmonic lattice threads linking adjacent twin tips
  ctx.beginPath();
  for (let i = 0; i < petals.length; i++) {
    const curr = petals[i];
    const next = petals[(i + 1) % petals.length];
    ctx.moveTo(curr.yellowTip.x, curr.yellowTip.y);
    ctx.lineTo(curr.blueTip.x, curr.blueTip.y);
    ctx.lineTo(next.yellowTip.x, next.yellowTip.y);
  }
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Blue Extraordinary Prism Petals
  for (const p of petals) {
    const blueGrad = ctx.createLinearGradient(0, 0, p.blueTip.x, p.blueTip.y);
    blueGrad.addColorStop(0, `rgba(224, 242, 254, ${0.38 * metrics.blueIntensity})`);
    blueGrad.addColorStop(0.45, palette.blueGlow);
    blueGrad.addColorStop(1, `rgba(14, 165, 233, ${0.12 * metrics.blueIntensity})`);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(p.blueLeft.x, p.blueLeft.y);
    ctx.lineTo(p.blueTip.x, p.blueTip.y);
    ctx.lineTo(p.blueRight.x, p.blueRight.y);
    ctx.closePath();
    ctx.fillStyle = blueGrad;
    ctx.fill();

    ctx.strokeStyle = palette.bluePrimary;
    ctx.globalAlpha = 0.42 + 0.42 * metrics.blueIntensity;
    ctx.lineWidth = 1.35;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Central laser spine for blue ray
    ctx.beginPath();
    ctx.moveTo(p.facetVertex.x * 0.45, p.facetVertex.y * 0.45);
    ctx.lineTo(p.blueTip.x, p.blueTip.y);
    ctx.strokeStyle = palette.blueCore;
    ctx.globalAlpha = 0.35 * metrics.blueIntensity;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Yellow Ordinary Prism Petals
  for (const p of petals) {
    const yellowGrad = ctx.createLinearGradient(0, 0, p.yellowTip.x, p.yellowTip.y);
    yellowGrad.addColorStop(0, `rgba(254, 249, 195, ${0.40 * metrics.yellowIntensity})`);
    yellowGrad.addColorStop(0.48, palette.yellowGlow);
    yellowGrad.addColorStop(1, `rgba(250, 204, 21, ${0.12 * metrics.yellowIntensity})`);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(p.yellowLeft.x, p.yellowLeft.y);
    ctx.lineTo(p.yellowTip.x, p.yellowTip.y);
    ctx.lineTo(p.yellowRight.x, p.yellowRight.y);
    ctx.closePath();
    ctx.fillStyle = yellowGrad;
    ctx.fill();

    ctx.strokeStyle = palette.yellowPrimary;
    ctx.globalAlpha = 0.44 + 0.44 * metrics.yellowIntensity;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Central laser spine for yellow ray
    ctx.beginPath();
    ctx.moveTo(p.facetVertex.x * 0.45, p.facetVertex.y * 0.45);
    ctx.lineTo(p.yellowTip.x, p.yellowTip.y);
    ctx.strokeStyle = palette.yellowCore;
    ctx.globalAlpha = 0.38 * metrics.yellowIntensity;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // 6. Twin Interlocking Newtonian Equilateral Prisms (Yellow Triangle + Blue Counter-Triangle)
  const prismR = outerRadius * 0.46;
  const splitHalf = degToRad(metrics.angularSplitDeg * 2.5 + 6);

  // Blue Prism Triangle
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = -phaseRad * 0.6 + splitHalf + (k * Math.PI * 2) / 3 - Math.PI / 2;
    const vx = Math.cos(a) * prismR;
    const vy = Math.sin(a) * prismR;
    if (k === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.strokeStyle = palette.bluePrimary;
  ctx.lineWidth = 2.0;
  ctx.globalAlpha = 0.78;
  ctx.stroke();

  // Yellow Prism Triangle
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = phaseRad * 0.6 - splitHalf + (k * Math.PI * 2) / 3 + Math.PI / 2;
    const vx = Math.cos(a) * prismR;
    const vy = Math.sin(a) * prismR;
    if (k === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.strokeStyle = palette.yellowPrimary;
  ctx.lineWidth = 2.0;
  ctx.globalAlpha = 0.82;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 7. Faceted Peridot Crystal Crown Table & Tip Jewels
  ctx.beginPath();
  petals.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.facetVertex.x, p.facetVertex.y);
    else ctx.lineTo(p.facetVertex.x, p.facetVertex.y);
  });
  ctx.closePath();
  ctx.strokeStyle = palette.crystalEdge;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Jewel nodes at yellow and blue tips
  for (const p of petals) {
    ctx.beginPath();
    ctx.arc(p.yellowTip.x, p.yellowTip.y, 2.7, 0, Math.PI * 2);
    ctx.fillStyle = palette.yellowCore;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(p.blueTip.x, p.blueTip.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = palette.blueCore;
    ctx.fill();
  }

  // 8. Radiant Central Singularity Core (matching attached white-blue sphere reference)
  const coreRadius = outerRadius * 0.14;
  const outerHalo = ctx.createRadialGradient(0, 0, coreRadius * 0.1, 0, 0, coreRadius * 2.8);
  outerHalo.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  outerHalo.addColorStop(0.24, 'rgba(186, 230, 253, 0.72)');
  outerHalo.addColorStop(0.55, 'rgba(250, 204, 21, 0.24)');
  outerHalo.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.beginPath();
  ctx.arc(0, 0, coreRadius * 2.8, 0, Math.PI * 2);
  ctx.fillStyle = outerHalo;
  ctx.fill();

  ctx.globalCompositeOperation = 'source-over';
  ctx.beginPath();
  ctx.arc(0, 0, coreRadius * 0.56, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = '#7DD3FC';
  ctx.shadowBlur = 22;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.restore(); // exit translate(cx, cy)

  // 9. Optional Keepsake Inscription Footer on Exported PNG
  if (stampInscription) {
    const footerY = height - 118;
    ctx.fillStyle = 'rgba(7, 11, 24, 0.86)';
    ctx.fillRect(64, footerY - 34, width - 128, 102);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, footerY - 34, width - 128, 102);

    ctx.fillStyle = '#FEF08A';
    ctx.font = '600 24px "Fraunces", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(stampInscription.headline, cx, footerY + 2);

    ctx.fillStyle = '#BAE6FD';
    ctx.font = '400 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      `For ${stampInscription.recipientEmail} · Best Friend ${stampInscription.bestFriendEmail}`,
      cx,
      footerY + 36,
    );
  }

  ctx.restore();
}

export const PeridotPrismCanvas = React.forwardRef<
  PeridotPrismCanvasHandle,
  PeridotPrismCanvasProps
>(function PeridotPrismCanvas({ config, isPlaying, inscription }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef<PrismConfig>(config);
  const playingRef = useRef<boolean>(isPlaying);
  const inscriptionRef = useRef<DedicationInscription>(inscription);
  const phaseRef = useRef<number>(-Math.PI / 12);
  const coreImageRef = useRef<CanvasImageSource | null>(null);
  const pulsesRef = useRef<PulseWave[]>([]);
  const requestDrawRef = useRef<(() => void) | null>(null);
  const dragStateRef = useRef<{ active: boolean; startAngle: number; initialPhase: number }>({
    active: false,
    startAngle: 0,
    initialPhase: 0,
  });

  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    configRef.current = config;
    requestDrawRef.current?.();
  }, [config]);

  useEffect(() => {
    playingRef.current = isPlaying;
    requestDrawRef.current?.();
  }, [isPlaying]);

  useEffect(() => {
    inscriptionRef.current = inscription;
  }, [inscription]);

  // Preload attached light-core asset once and feather into a circular alpha mask
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const size = 512;
      const offscreen = document.createElement('canvas');
      offscreen.width = size;
      offscreen.height = size;
      const octx = offscreen.getContext('2d');
      if (octx) {
        octx.drawImage(img, 0, 0, size, size);
        octx.globalCompositeOperation = 'destination-in';
        const mask = octx.createRadialGradient(
          size / 2,
          size / 2,
          size * 0.05,
          size / 2,
          size / 2,
          size * 0.46,
        );
        mask.addColorStop(0, 'rgba(0,0,0,1)');
        mask.addColorStop(0.65, 'rgba(0,0,0,0.85)');
        mask.addColorStop(1, 'rgba(0,0,0,0)');
        octx.fillStyle = mask;
        octx.fillRect(0, 0, size, size);
        coreImageRef.current = offscreen;
      } else {
        coreImageRef.current = img;
      }
      requestDrawRef.current?.();
    };
    img.src = SOURCE_CORE_IMAGE_PATH;
  }, []);

  useImperativeHandle(ref, () => ({
    exportKeepsakePng: () => {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = 1600;
      exportCanvas.height = 1600;
      const exportCtx = exportCanvas.getContext('2d');
      if (!exportCtx) return null;

      const currentInscription = inscriptionRef.current;
      drawPrismMandalaScene(
        exportCtx,
        1600,
        1600,
        configRef.current,
        phaseRef.current,
        coreImageRef.current,
        [],
        performance.now(),
        currentInscription.stampOnExport ? currentInscription : undefined,
      );
      return exportCanvas.toDataURL('image/png');
    },
    nudgeRotationDeg: (deltaDeg: number) => {
      phaseRef.current += degToRad(deltaDeg);
      requestDrawRef.current?.();
    },
    triggerPulse: () => {
      pulsesRef.current = [
        ...pulsesRef.current.slice(-4),
        { bornMs: performance.now(), durationMs: 1300 },
      ];
      requestDrawRef.current?.();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let timerId = 0;
    let scheduled = false;
    let lastTime = performance.now();

    const drawNow = (now: number) => {
      scheduled = false;
      const dtSec = Math.min(0.12, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const isAnimatingOrbit =
        playingRef.current &&
        !prefersReducedMotion &&
        !dragStateRef.current.active &&
        configRef.current.rotationRpm > 0;

      if (isAnimatingOrbit) {
        const radPerSec = (configRef.current.rotationRpm * Math.PI * 2) / 60;
        phaseRef.current = (phaseRef.current + radPerSec * dtSec) % (Math.PI * 2);
      }

      if (pulsesRef.current.length > 0) {
        pulsesRef.current = pulsesRef.current.filter((p) => now - p.bornMs <= p.durationMs);
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawPrismMandalaScene(
          ctx,
          canvas.width,
          canvas.height,
          configRef.current,
          phaseRef.current,
          coreImageRef.current,
          pulsesRef.current,
          now,
        );
      }

      // afterDraw throttled scheduling: yield main thread between frames; sleep completely when idle
      if (isAnimatingOrbit || pulsesRef.current.length > 0) {
        window.clearTimeout(timerId);
        timerId = window.setTimeout(() => {
          scheduleFrame();
        }, 55);
      }
    };

    const scheduleFrame = () => {
      if (scheduled) return;
      scheduled = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(drawNow);
    };

    requestDrawRef.current = scheduleFrame;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(300, Math.round(rect.width * dpr));
      const nextH = Math.max(300, Math.round(rect.height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
        scheduleFrame();
      }
    };

    syncSize();
    scheduleFrame();
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(canvas);

    return () => {
      requestDrawRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
    };
  }, []);

  const getPointerAngle = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    return Math.atan2(y, x);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startAngle: getPointerAngle(e),
      initialPhase: phaseRef.current,
    };
    setIsDragging(true);
    pulsesRef.current = [
      ...pulsesRef.current.slice(-4),
      { bornMs: performance.now(), durationMs: 1200 },
    ];
    requestDrawRef.current?.();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.active) return;
    const currentAngle = getPointerAngle(e);
    phaseRef.current =
      dragStateRef.current.initialPhase + (currentAngle - dragStateRef.current.startAngle);
    requestDrawRef.current?.();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current.active) {
      dragStateRef.current.active = false;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      requestDrawRef.current?.();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      phaseRef.current -= degToRad(6);
      requestDrawRef.current?.();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      phaseRef.current += degToRad(6);
      requestDrawRef.current?.();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pulsesRef.current = [
        ...pulsesRef.current.slice(-4),
        { bornMs: performance.now(), durationMs: 1300 },
      ];
      requestDrawRef.current?.();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      data-testid="peridot-prism-canvas"
      data-palette={config.paletteId}
      data-symmetry={config.symmetry}
      data-playing={isPlaying ? 'true' : 'false'}
      tabIndex={0}
      aria-label={`Interactive Peridot Twin yellow and blue crystal prism mandala with ${config.symmetry}-fold symmetry. Drag to rotate crystal facets or use Left and Right arrow keys.`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`w-full aspect-square max-h-[490px] mx-auto rounded-xl border border-slate-800/90 bg-[#050915] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 touch-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    />
  );
});
