import React, { useState } from 'react';
import {
  PrismConfig,
  PrismPreset,
  TWIN_PALETTES,
  validatePresetName,
} from '../utils/prismOptics';

interface PresetsSectionProps {
  presets: PrismPreset[];
  activeConfig: PrismConfig;
  onApplyPreset: (preset: PrismPreset) => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (id: string) => void;
}

type PresetFilter = 'all' | 'curated' | 'custom';

function isConfigMatching(a: PrismConfig, b: PrismConfig): boolean {
  return (
    a.paletteId === b.paletteId &&
    a.symmetry === b.symmetry &&
    a.incidentAngleDeg === b.incidentAngleDeg &&
    Math.abs(a.birefringenceDelta - b.birefringenceDelta) < 0.0005 &&
    a.yellowBlueBalance === b.yellowBlueBalance
  );
}

export const PresetsSection: React.FC<PresetsSectionProps> = ({
  presets,
  activeConfig,
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
}) => {
  const [filter, setFilter] = useState<PresetFilter>('all');
  const [newName, setNewName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const filteredPresets = presets.filter((preset) => {
    if (filter === 'curated') return preset.builtIn;
    if (filter === 'custom') return !preset.builtIn;
    return true;
  });

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validatePresetName(
      newName,
      presets.map((p) => p.name),
    );
    if (!validation.valid) {
      setNameError(validation.error);
      setStatusMessage(null);
      return;
    }
    setNameError(null);
    onSavePreset(validation.value);
    setNewName('');
    setStatusMessage(`Saved custom preset "${validation.value}".`);
  };

  return (
    <section
      id="saved-presets"
      aria-labelledby="saved-presets-heading"
      className="py-16 border-t border-slate-800/80"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs text-slate-400 mb-2">
              <span>Harmonic Configurations</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>Instant Optical Recall</span>
            </p>
            <h2
              id="saved-presets-heading"
              className="text-2xl sm:text-3xl font-semibold text-slate-50 tracking-wide [text-wrap:balance]"
            >
              Twin Crystal Mandala Presets
            </h2>
          </div>

          {/* Save Current Configuration Form */}
          <form
            onSubmit={handleSaveSubmit}
            noValidate
            className="flex flex-col sm:flex-row items-stretch sm:items-start gap-3"
          >
            <div className="flex flex-col">
              <label htmlFor="new-preset-name" className="sr-only">
                New preset name
              </label>
              <input
                id="new-preset-name"
                type="text"
                placeholder="Name current twin setup..."
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                className="min-w-[230px] px-3.5 py-2.5 text-sm rounded-lg bg-[#0B1124] border border-slate-700 text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-sky-400"
              />
              {nameError && (
                <span role="alert" className="mt-1.5 text-xs text-rose-400">
                  {nameError}
                </span>
              )}
              {statusMessage && !nameError && (
                <span role="status" className="mt-1.5 text-xs text-sky-300">
                  {statusMessage}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-sky-400 text-slate-950 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Save Current Preset
            </button>
          </form>
        </div>

        {/* Interactive Filter Controls */}
        <div
          role="group"
          aria-label="Filter mandala presets"
          className="inline-flex flex-wrap max-w-full items-center gap-1 p-1 mb-8 rounded-lg bg-[#0B1124] border border-slate-800"
        >
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === 'all'
                ? 'bg-slate-800 text-slate-50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Presets ({presets.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('curated')}
            className={`px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === 'curated'
                ? 'bg-slate-800 text-slate-50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Curated Twins ({presets.filter((p) => p.builtIn).length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('custom')}
            className={`px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === 'custom'
                ? 'bg-slate-800 text-slate-50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Saved by You ({presets.filter((p) => !p.builtIn).length})
          </button>
        </div>

        {filteredPresets.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-[#0B1124] p-8 text-center">
            <p className="text-sm text-slate-300">
              You haven’t saved any custom twin prism presets yet. Tune the yellow and blue sliders
              above and enter a name to save your first keepsake configuration.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredPresets.map((preset) => {
              const palette = TWIN_PALETTES[preset.config.paletteId];
              const isActive = isConfigMatching(activeConfig, preset.config);

              return (
                <article
                  key={preset.id}
                  className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                    isActive
                      ? 'border-amber-400/80 bg-[#0F1730]'
                      : 'border-slate-800 bg-[#0B1124] hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-2">
                      <span>{palette.label}</span>
                      {isActive && (
                        <span className="font-semibold text-amber-300">Active</span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-slate-100">
                      {preset.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      {preset.subtitle}
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs font-mono tabular-nums text-slate-300">
                      <span>{preset.config.symmetry} facets</span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span>
                      <span>θ_i {preset.config.incidentAngleDeg}°</span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span>
                      <span>Δn {preset.config.birefringenceDelta.toFixed(3)}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onApplyPreset(preset)}
                      aria-label={`Load preset '${preset.name}'`}
                      className={`flex-1 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                        isActive
                          ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                          : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                      }`}
                    >
                      {isActive ? 'Loaded' : 'Load Preset'}
                    </button>

                    {!preset.builtIn && (
                      <button
                        type="button"
                        onClick={() => onDeletePreset(preset.id)}
                        aria-label={`Delete preset '${preset.name}'`}
                        className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-700 text-slate-300 hover:text-rose-300 hover:border-rose-400/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
