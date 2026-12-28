import React, { useEffect, useState } from 'react';
import {
  DEFAULT_INSCRIPTION,
  DedicationInscription,
  validateInscription,
} from '../utils/prismOptics';

interface DedicationSectionProps {
  inscription: DedicationInscription;
  onSaveInscription: (next: DedicationInscription) => void;
  onExportPng: () => void;
}

export const DedicationSection: React.FC<DedicationSectionProps> = ({
  inscription,
  onSaveInscription,
  onExportPng,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<DedicationInscription>(inscription);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setDraft(inscription);
  }, [inscription]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateInscription(draft);
    if (!result.valid) {
      setErrorMsg(result.error);
      setSavedNotice(null);
      return;
    }
    setErrorMsg(null);
    onSaveInscription(result.value);
    setIsEditing(false);
    setSavedNotice('Keepsake dedication updated and saved.');
  };

  const handleResetOriginal = () => {
    setDraft(DEFAULT_INSCRIPTION);
    setErrorMsg(null);
    onSaveInscription(DEFAULT_INSCRIPTION);
    setIsEditing(false);
    setSavedNotice('Restored original Peridot Twin dedication.');
  };

  return (
    <section
      id="dedication"
      aria-labelledby="dedication-heading"
      className="py-16 border-t border-slate-800/80"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Keepsake Plaque Display */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0B1124] p-8">
            <p className="text-xs text-amber-300/90 tracking-wide mb-3">
              <span>Peridot Twin Keepsake Dedication</span>
              <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
              <span className="text-sky-300">Yellow &amp; Blue Crystal Edition</span>
            </p>

            <h2
              id="dedication-heading"
              className="text-2xl sm:text-3xl font-semibold text-slate-50 tracking-wide [text-wrap:balance]"
            >
              {inscription.headline}
            </h2>

            <p className="mt-4 text-base text-slate-200 leading-relaxed">
              {inscription.blessing}
            </p>

            <dl className="mt-8 pt-6 border-t border-slate-800/90 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <dt className="text-xs text-slate-400">For My Son (Prism Recipient)</dt>
                <dd className="mt-1 text-base font-semibold text-amber-300 break-all">
                  <a
                    href={`mailto:${inscription.recipientEmail}`}
                    className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    {inscription.recipientEmail}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-xs text-slate-400">His Best Friend</dt>
                <dd className="mt-1 text-base font-semibold text-sky-300 break-all">
                  <a
                    href={`mailto:${inscription.bestFriendEmail}`}
                    className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                  >
                    {inscription.bestFriendEmail}
                  </a>
                </dd>
              </div>
            </dl>

            <div className="mt-8 pt-6 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-slate-400">
                <span>PNG Export Stamp: {inscription.stampOnExport ? 'Included' : 'Off'}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>Newtonian Prism Mandala Series</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing((prev) => !prev);
                    setErrorMsg(null);
                    setSavedNotice(null);
                  }}
                  aria-expanded={isEditing}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-800/80 text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  {isEditing ? 'Close Editor' : 'Edit Inscription'}
                </button>

                <button
                  type="button"
                  onClick={onExportPng}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  Download Stamped PNG
                </button>
              </div>
            </div>

            {savedNotice && (
              <p role="status" className="mt-4 text-xs text-sky-300">
                {savedNotice}
              </p>
            )}
          </div>

          {/* Right Column: Editorial Context or Active Inscription Form */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0B1124] p-7">
            {!isEditing ? (
              <div>
                <h3 className="text-lg font-semibold text-slate-100">
                  The Story of the Twin Rays
                </h3>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  Peridot crystals formed deep in celestial and volcanic mantles carry a rare gift
                  known as double refraction: every single beam of light entering the gem emerges as
                  inseparable twins.
                </p>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  In this Yellow &amp; Blue Twin Prism, warm solar yellow and clear sapphire blue
                  orbit the same luminous center—honoring family, Mema’s lasting friendship, and the
                  enduring bond between <span className="text-amber-200">{inscription.recipientEmail}</span>{' '}
                  and <span className="text-sky-200">{inscription.bestFriendEmail}</span>.
                </p>

                <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between gap-4">
                  <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inscription.stampOnExport}
                      onChange={(e) =>
                        onSaveInscription({
                          ...inscription,
                          stampOnExport: e.target.checked,
                        })
                      }
                      className="w-4 h-4 rounded border-slate-600 accent-amber-400"
                    />
                    <span>Include dedication plaque on exported PNG</span>
                  </label>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-label="Edit keepsake dedication">
                <h3 className="text-lg font-semibold text-slate-100 mb-4">
                  Customize Keepsake Inscription
                </h3>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="inscription-headline"
                      className="block text-xs font-semibold text-slate-300 mb-1.5"
                    >
                      Dedication Title
                    </label>
                    <input
                      id="inscription-headline"
                      type="text"
                      value={draft.headline}
                      onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#070B18] border border-slate-700 text-slate-100 focus-visible:outline-2 focus-visible:outline-sky-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="recipient-email"
                        className="block text-xs font-semibold text-slate-300 mb-1.5"
                      >
                        Son’s Email
                      </label>
                      <input
                        id="recipient-email"
                        type="email"
                        value={draft.recipientEmail}
                        onChange={(e) => setDraft({ ...draft, recipientEmail: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#070B18] border border-slate-700 text-slate-100 focus-visible:outline-2 focus-visible:outline-sky-400"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="friend-email"
                        className="block text-xs font-semibold text-slate-300 mb-1.5"
                      >
                        Best Friend’s Email
                      </label>
                      <input
                        id="friend-email"
                        type="email"
                        value={draft.bestFriendEmail}
                        onChange={(e) => setDraft({ ...draft, bestFriendEmail: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#070B18] border border-slate-700 text-slate-100 focus-visible:outline-2 focus-visible:outline-sky-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inscription-blessing"
                      className="block text-xs font-semibold text-slate-300 mb-1.5"
                    >
                      Personal Blessing &amp; Note
                    </label>
                    <textarea
                      id="inscription-blessing"
                      rows={3}
                      value={draft.blessing}
                      onChange={(e) => setDraft({ ...draft, blessing: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#070B18] border border-slate-700 text-slate-100 focus-visible:outline-2 focus-visible:outline-sky-400"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.stampOnExport}
                      onChange={(e) => setDraft({ ...draft, stampOnExport: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-600 accent-amber-400"
                    />
                    <span>Stamp dedication onto exported Mandala PNG</span>
                  </label>

                  {errorMsg && (
                    <p role="alert" className="text-xs text-rose-400 font-medium">
                      {errorMsg}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleResetOriginal}
                      className="px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Restore Default
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(inscription);
                          setErrorMsg(null);
                          setIsEditing(false);
                        }}
                        className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-400 text-slate-950 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Save Inscription
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
