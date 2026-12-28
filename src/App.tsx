/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  PeridotPrismCanvas,
  PeridotPrismCanvasHandle,
} from './components/PeridotPrismCanvas';
import { BirefringenceDiagram } from './components/BirefringenceDiagram';
import { DedicationSection } from './components/DedicationSection';
import { PresetsSection } from './components/PresetsSection';
import {
  BUILT_IN_PRESETS,
  DEFAULT_INSCRIPTION,
  DEFAULT_PRISM_CONFIG,
  DedicationInscription,
  PrismConfig,
  PrismPreset,
  TWIN_PALETTES,
  TwinPaletteId,
  computeBirefringence,
} from './utils/prismOptics';

const STORAGE_CUSTOM_PRESETS_KEY = 'peridot_twin_custom_presets_v1';
const STORAGE_INSCRIPTION_KEY = 'peridot_twin_inscription_v1';
const STORAGE_ACTIVE_CONFIG_KEY = 'peridot_twin_active_config_v1';

function loadStoredJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const canvasHandleRef = useRef<PeridotPrismCanvasHandle | null>(null);

  const [config, setConfig] = useState<PrismConfig>(() =>
    loadStoredJson<PrismConfig>(STORAGE_ACTIVE_CONFIG_KEY, DEFAULT_PRISM_CONFIG),
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [customPresets, setCustomPresets] = useState<PrismPreset[]>(() =>
    loadStoredJson<PrismPreset[]>(STORAGE_CUSTOM_PRESETS_KEY, []),
  );
  const [inscription, setInscription] = useState<DedicationInscription>(() =>
    loadStoredJson<DedicationInscription>(STORAGE_INSCRIPTION_KEY, DEFAULT_INSCRIPTION),
  );
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ACTIVE_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [config]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_PRESETS_KEY, JSON.stringify(customPresets));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [customPresets]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_INSCRIPTION_KEY, JSON.stringify(inscription));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [inscription]);

  const metrics = useMemo(() => computeBirefringence(config), [config]);
  const allPresets = useMemo(
    () => [...BUILT_IN_PRESETS, ...customPresets],
    [customPresets],
  );
  const activePalette = TWIN_PALETTES[config.paletteId];

  const handleExportPng = () => {
    const dataUrl = canvasHandleRef.current?.exportKeepsakePng();
    if (!dataUrl) {
      setExportFeedback('Unable to export PNG right now.');
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `peridot-twin-prism-${config.symmetry}-fold.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportFeedback(
      `Exported 1600×1600 PNG (${config.symmetry}-fold ${activePalette.label}).`,
    );
  };

  const handleSavePreset = (name: string) => {
    const created: PrismPreset = {
      id: `custom-${Date.now()}`,
      name,
      subtitle: `${config.symmetry}-fold ${TWIN_PALETTES[config.paletteId].label} keepsake`,
      builtIn: false,
      config: { ...config },
    };
    setCustomPresets((prev) => [created, ...prev]);
  };

  const handleDeletePreset = (id: string) => {
    setCustomPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleResetDefaults = () => {
    setConfig(DEFAULT_PRISM_CONFIG);
    setIsPlaying(true);
    canvasHandleRef.current?.triggerPulse();
  };

  const yellowPct = config.yellowBlueBalance;
  const bluePct = 100 - config.yellowBlueBalance;

  return (
    <div className="min-h-screen bg-[#070B18] text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-6 py-4 border-b border-slate-800/90 bg-[#070B18]/90 backdrop-blur-md">
        <a
          href="#prism-stage"
          className="text-lg font-semibold font-display tracking-wide text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          Peridot Twin Prism
        </a>

        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <a
            href="#prism-stage"
            className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Prism Stage
          </a>
          <a
            href="#twin-optics"
            className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Twin Optics
          </a>
          <a
            href="#dedication"
            className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Dedication
          </a>
          <a
            href="#saved-presets"
            className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Saved Presets
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleExportPng}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Export Mandala PNG
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero & Interactive Two-Zone Prism Sandbox */}
        <section id="prism-stage" aria-labelledby="hero-heading" className="pt-7 pb-14">
          <div className="max-w-[1200px] mx-auto px-6">
            {/* Editorial Intro & Dedication Kicker */}
            <div className="max-w-3xl mb-6">
              <p className="text-xs text-slate-300 mb-2.5">
                <span className="text-amber-300">Yellow &amp; Blue Peridot Twin Edition</span>
                <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
                <span>For {inscription.recipientEmail}</span>
                <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
                <span className="text-sky-300">Best Friend {inscription.bestFriendEmail}</span>
              </p>

              <h1
                id="hero-heading"
                className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-slate-50 leading-tight tracking-wide [text-wrap:balance]"
              >
                Yellow &amp; Blue Peridot Twin Crystal Prism Mandala
              </h1>

              <p className="mt-3 text-base text-slate-300 leading-relaxed max-w-2xl">
                Inspired by Isaac Newton’s refractive prism mandala and natural peridot double
                refraction—splitting one radiant white-blue core into inseparable solar-yellow and
                sapphire-blue twin rays.
              </p>
            </div>

            {exportFeedback && (
              <div
                role="status"
                className="mb-6 px-4 py-2.5 rounded-lg border border-sky-400/40 bg-sky-950/40 text-xs text-sky-200 flex items-center justify-between gap-4"
              >
                <span>{exportFeedback}</span>
                <button
                  type="button"
                  onClick={() => setExportFeedback(null)}
                  className="text-xs font-semibold text-sky-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Two-Zone Educational & Artistic Optical Sandbox */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Zone (~60-65%): Interactive Crystal Mandala Stage */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <PeridotPrismCanvas
                  ref={canvasHandleRef}
                  config={config}
                  isPlaying={isPlaying}
                  inscription={inscription}
                />

                {/* Stage Playback & Direct Action Bar */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((prev) => !prev)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-700 bg-[#0B1124] text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                      {isPlaying ? 'Pause Rotation' : 'Resume Rotation'}
                    </button>

                    <button
                      type="button"
                      onClick={() => canvasHandleRef.current?.triggerPulse()}
                      className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-700 bg-[#0B1124] text-amber-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                    >
                      Pulse Light Wave
                    </button>

                    <button
                      type="button"
                      onClick={() => canvasHandleRef.current?.nudgeRotationDeg(15)}
                      className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-800 bg-[#0B1124] text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                      Rotate +15°
                    </button>
                  </div>

                  <span>Drag crystal stage to steer facets</span>
                </div>
              </div>

              {/* Right Zone (~35-40%): Optical Control & Twin Harmony Deck */}
              <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0B1124] p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
                    <h2 className="text-lg font-semibold text-slate-50">
                      Twin Prism Controls
                    </h2>
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      className="text-xs font-medium text-slate-300 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                      Reset Defaults
                    </button>
                  </div>

                  {/* Twin Palette Harmony Selector */}
                  <div className="mt-5">
                    <span className="block text-xs font-semibold text-slate-300 mb-2">
                      Yellow &amp; Blue Twin Spectrum
                    </span>
                    <div
                      role="group"
                      aria-label="Select yellow and blue twin color spectrum"
                      className="grid grid-cols-2 gap-2"
                    >
                      {(Object.keys(TWIN_PALETTES) as TwinPaletteId[]).map((id) => {
                        const spec = TWIN_PALETTES[id];
                        const selected = config.paletteId === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setConfig((prev) => ({ ...prev, paletteId: id }))}
                            aria-pressed={selected}
                            className={`px-3 py-2 text-left text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                              selected
                                ? 'border-amber-400 bg-slate-800/90 text-amber-200'
                                : 'border-slate-800 bg-[#070B18] text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            {spec.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Precision Labeled Sliders */}
                  <div className="mt-6 space-y-5">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <label htmlFor="slider-symmetry" className="font-semibold text-slate-200">
                          Mandala Symmetry
                        </label>
                        <span className="font-mono tabular-nums text-amber-300">
                          {config.symmetry} facets
                        </span>
                      </div>
                      <input
                        id="slider-symmetry"
                        type="range"
                        min={3}
                        max={16}
                        step={1}
                        value={config.symmetry}
                        onChange={(e) =>
                          setConfig((prev) => ({ ...prev, symmetry: Number(e.target.value) }))
                        }
                        className="w-full accent-amber-400 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <label htmlFor="slider-incident" className="font-semibold text-slate-200">
                          Incident Prism Angle
                        </label>
                        <span className="font-mono tabular-nums text-sky-300">
                          {config.incidentAngleDeg}°
                        </span>
                      </div>
                      <input
                        id="slider-incident"
                        type="range"
                        min={15}
                        max={75}
                        step={1}
                        value={config.incidentAngleDeg}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            incidentAngleDeg: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-sky-400 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <label htmlFor="slider-split" className="font-semibold text-slate-200">
                          Twin Birefringence Split
                        </label>
                        <span className="font-mono tabular-nums text-amber-300">
                          {config.birefringenceDelta.toFixed(3)} Δn
                        </span>
                      </div>
                      <input
                        id="slider-split"
                        type="range"
                        min={0.02}
                        max={0.12}
                        step={0.002}
                        value={config.birefringenceDelta}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            birefringenceDelta: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-amber-400 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <label htmlFor="slider-balance" className="font-semibold text-slate-200">
                          Yellow / Blue Twin Balance
                        </label>
                        <span className="font-mono tabular-nums text-slate-200">
                          {yellowPct}% Y · {bluePct}% B
                        </span>
                      </div>
                      <input
                        id="slider-balance"
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={config.yellowBlueBalance}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            yellowBlueBalance: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-sky-400 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <label htmlFor="slider-rpm" className="font-semibold text-slate-200">
                          Orbital Drift Speed
                        </label>
                        <span className="font-mono tabular-nums text-slate-300">
                          {config.rotationRpm.toFixed(2)} rpm
                        </span>
                      </div>
                      <input
                        id="slider-rpm"
                        type="range"
                        min={0}
                        max={2}
                        step={0.05}
                        value={config.rotationRpm}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            rotationRpm: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-amber-400 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Tabular Optical Readout (Unboxed clean metadata) */}
                <div className="mt-7 pt-5 border-t border-slate-800/90">
                  <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                    <div>
                      <span className="block text-slate-400">Yellow Ordinary Ray</span>
                      <span className="font-mono tabular-nums font-semibold text-amber-300">
                        θ_Y = {metrics.refractionYellowDeg}°
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-400">Blue Extraordinary Ray</span>
                      <span className="font-mono tabular-nums font-semibold text-sky-300">
                        θ_B = {metrics.refractionBlueDeg}°
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-400">Twin Angular Split</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-100">
                        Δθ = {metrics.angularSplitDeg}°
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-400">Active Mandala Beams</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-100">
                        {metrics.totalRefractedBeams} rays
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Newtonian Birefringence Live Diagram & Attached Core Light */}
        <BirefringenceDiagram
          config={config}
          metrics={metrics}
          onToggleEmbedCore={() =>
            setConfig((prev) => ({ ...prev, embedSourceCore: !prev.embedSourceCore }))
          }
        />

        {/* Section 3: Keepsake Dedication for davidehau78@gmail.com & isaiah9238@gmail.com */}
        <DedicationSection
          inscription={inscription}
          onSaveInscription={setInscription}
          onExportPng={handleExportPng}
        />

        {/* Section 4: Curated & Custom Saved Twin Mandala Presets */}
        <PresetsSection
          presets={allPresets}
          activeConfig={config}
          onApplyPreset={(preset) => {
            setConfig({ ...preset.config });
            canvasHandleRef.current?.triggerPulse();
          }}
          onSavePreset={handleSavePreset}
          onDeletePreset={handleDeletePreset}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-800/80 py-8 px-6 text-xs text-slate-400">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p>
            <span>Peridot Twin Crystal Prism — Yellow &amp; Blue Edition</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Dedicated to {inscription.recipientEmail} &amp; {inscription.bestFriendEmail}</span>
          </p>
          <a
            href="#prism-stage"
            className="text-slate-300 hover:text-amber-300 transition-colors whitespace-nowrap"
          >
            Back to Prism Stage
          </a>
        </div>
      </footer>
    </div>
  );
}
