import React, { useState } from 'react';
import {
  BirefringenceMetrics,
  PrismConfig,
  SOURCE_CORE_IMAGE_PATH,
  TWIN_PALETTES,
  degToRad,
} from '../utils/prismOptics';

interface BirefringenceDiagramProps {
  config: PrismConfig;
  metrics: BirefringenceMetrics;
  onToggleEmbedCore: () => void;
}

export const BirefringenceDiagram: React.FC<BirefringenceDiagramProps> = ({
  config,
  metrics,
  onToggleEmbedCore,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const palette = TWIN_PALETTES[config.paletteId];

  // SVG Ray Coordinates (ViewBox 0 0 680 310)
  // Entry point on left crystal face of equilateral prism:
  // Prism vertices: Apex (330, 42), BottomLeft (205, 258), BottomRight (455, 258)
  const entryX = 264;
  const entryY = 156;

  // Incoming incident ray angle relative to left face normal
  const incidentVisualRad = degToRad(180 + (config.incidentAngleDeg - 42) * 0.45);
  const sourceX = entryX + Math.cos(incidentVisualRad) * 185;
  const sourceY = entryY + Math.sin(incidentVisualRad) * 115;

  // Inside crystal: Yellow ordinary ray bends less; Blue extraordinary ray bends further down
  const internalSpread = 12 + (config.birefringenceDelta - 0.02) * 240;
  const exitYellowX = 402;
  const exitYellowY = 166 - internalSpread * 0.25;
  const exitBlueX = 415;
  const exitBlueY = 188 + internalSpread * 0.42;

  // Emerging refracted twin rays on the right
  const outYellowEndX = 632;
  const outYellowEndY = exitYellowY + 22 + (config.incidentAngleDeg - 30) * 0.55;
  const outBlueEndX = 632;
  const outBlueEndY = exitBlueY + 52 + internalSpread * 0.9 + (config.incidentAngleDeg - 30) * 0.65;

  return (
    <section
      id="twin-optics"
      aria-labelledby="twin-optics-heading"
      className="py-16 border-t border-slate-800/80"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-xs text-slate-400 mb-2">
            <span>Newtonian Dispersion</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Olivine Double Refraction</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Snell’s Law Live Model</span>
          </p>
          <h2
            id="twin-optics-heading"
            className="text-2xl sm:text-3xl font-semibold text-slate-50 tracking-wide [text-wrap:balance]"
          >
            How the Peridot Twin Splits Light Into Yellow &amp; Blue
          </h2>
          <p className="mt-3 text-base text-slate-300 leading-relaxed">
            Isaac Newton demonstrated that a crystal prism reveals the hidden architecture within a
            single beam of white light. Natural peridot exhibits strong optical birefringence,
            dividing each entering ray into twin polarized paths—rendered here as a warm golden
            ordinary ray and a cerulean-blue extraordinary ray.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Live SVG Birefringence Cross-Section */}
          <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#0B1124] p-6 flex flex-col justify-between">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
              <h3 className="text-lg font-semibold text-slate-100">
                01. Live Twin Refraction Cross-Section
              </h3>
              <div className="text-xs font-mono tabular-nums text-slate-400">
                <span>n_Y = {metrics.nYellow.toFixed(3)}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>n_B = {metrics.nBlue.toFixed(3)}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>Split Δθ = {metrics.angularSplitDeg.toFixed(2)}°</span>
              </div>
            </div>

            <div className="w-full overflow-hidden rounded-lg bg-[#070B18] border border-slate-800/80 p-3">
              <svg
                viewBox="0 0 680 310"
                role="img"
                aria-label={`Optical ray diagram showing incident beam at ${config.incidentAngleDeg} degrees splitting into a yellow ray at ${metrics.refractionYellowDeg} degrees and a blue ray at ${metrics.refractionBlueDeg} degrees.`}
                className="w-full h-auto"
              >
                <defs>
                  <radialGradient id="diagramCoreGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="40%" stopColor="#93C5FD" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="crystalBody" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.16" />
                    <stop offset="50%" stopColor="#FACC15" stopOpacity="0.10" />
                    <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.20" />
                  </linearGradient>
                </defs>

                {/* Subtle reference grid lines */}
                <line x1="40" y1="258" x2="640" y2="258" stroke="#1E293B" strokeWidth="1" />
                <line
                  x1={entryX - 55}
                  y1={entryY - 32}
                  x2={entryX + 55}
                  y2={entryY + 32}
                  stroke="#475569"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* Incoming White-Blue Incident Beam */}
                <line
                  x1={sourceX}
                  y1={sourceY}
                  x2={entryX}
                  y2={entryY}
                  stroke="#E0F2FE"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx={sourceX} cy={sourceY} r="24" fill="url(#diagramCoreGlow)" />
                <circle cx={sourceX} cy={sourceY} r="6" fill="#FFFFFF" />

                {/* Faceted Equilateral Peridot Crystal Prism */}
                <polygon
                  points="330,42 205,258 455,258"
                  fill="url(#crystalBody)"
                  stroke={palette.crystalEdge}
                  strokeWidth="2"
                />
                {/* Inner twin facet bevel */}
                <polygon
                  points="330,68 228,244 432,244"
                  fill="none"
                  stroke="#38BDF8"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />

                {/* Internal Yellow Ordinary Ray */}
                <line
                  x1={entryX}
                  y1={entryY}
                  x2={exitYellowX}
                  y2={exitYellowY}
                  stroke={palette.yellowPrimary}
                  strokeWidth="2.8"
                />
                {/* Emerging Yellow Ordinary Ray */}
                <line
                  x1={exitYellowX}
                  y1={exitYellowY}
                  x2={outYellowEndX}
                  y2={outYellowEndY}
                  stroke={palette.yellowPrimary}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <circle cx={outYellowEndX} cy={outYellowEndY} r="4.5" fill={palette.yellowCore} />

                {/* Internal Blue Extraordinary Ray */}
                <line
                  x1={entryX}
                  y1={entryY}
                  x2={exitBlueX}
                  y2={exitBlueY}
                  stroke={palette.bluePrimary}
                  strokeWidth="2.8"
                />
                {/* Emerging Blue Extraordinary Ray */}
                <line
                  x1={exitBlueX}
                  y1={exitBlueY}
                  x2={outBlueEndX}
                  y2={outBlueEndY}
                  stroke={palette.bluePrimary}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <circle cx={outBlueEndX} cy={outBlueEndY} r="4.5" fill={palette.blueCore} />

                {/* Entry refraction vertex */}
                <circle cx={entryX} cy={entryY} r="4" fill="#FFFFFF" />

                {/* Clean Diagram Labels */}
                <text x={sourceX - 10} y={sourceY - 28} fill="#CBD5E1" fontSize="12" fontFamily="IBM Plex Mono, monospace">
                  θ_i = {config.incidentAngleDeg}°
                </text>
                <text x="275" y="282" fill="#94A3B8" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif">
                  Peridot Twin Crystal (60° Apex)
                </text>
                <text
                  x={outYellowEndX - 10}
                  y={outYellowEndY - 14}
                  textAnchor="end"
                  fill={palette.yellowCore}
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Yellow Twin (θ_Y {metrics.refractionYellowDeg}°)
                </text>
                <text
                  x={outBlueEndX - 10}
                  y={Math.min(300, outBlueEndY + 18)}
                  textAnchor="end"
                  fill={palette.blueCore}
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Blue Twin (θ_B {metrics.refractionBlueDeg}°)
                </text>
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <span>
                Formula: <code className="font-mono text-slate-200">n₁ · sin(θ_i) = n_{'{Y,B}'} · sin(θ_{'{Y,B}'})</code>
              </span>
              <span className="font-mono tabular-nums">
                Yellow Deviation {metrics.deviationYellowDeg}° · Blue Deviation {metrics.deviationBlueDeg}°
              </span>
            </div>
          </div>

          {/* Attached Radiant Core Source Reference Card */}
          <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0B1124] p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-100">
                02. Source Light Singularity
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                The radiant white-blue light sphere at the center of the prism mandala acts as the
                pure incident source before crystal birefringence divides it into yellow and blue
                twin symmetries.
              </p>

              <div className="mt-5 relative aspect-square w-full max-w-[240px] mx-auto rounded-lg overflow-hidden border border-slate-800 bg-[#050814] flex items-center justify-center">
                {!imageFailed ? (
                  <img
                    src={SOURCE_CORE_IMAGE_PATH}
                    alt="Radiant white-blue spherical light source embedded at the heart of the Peridot Twin prism"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label="Radiant white-blue light sphere fallback"
                    className="w-full h-full flex items-center justify-center bg-[radial-gradient(circle,#ffffff_0%,#60a5fa_22%,#0b1328_68%)]"
                  />
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-300">
                Core Halo Overlay: {config.embedSourceCore ? 'Active in Mandala' : 'Hidden'}
              </span>
              <button
                type="button"
                onClick={onToggleEmbedCore}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-800/80 text-slate-100 hover:bg-slate-700/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                {config.embedSourceCore ? 'Hide Core Halo' : 'Embed Core Halo'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
