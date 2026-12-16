import { Cookie, Settings2, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CookiePreferences } from '../types/portfolio';
import { readCookiePreferences, saveCookiePreferences } from '../utils/consent';

interface CookieConsentBannerProps {
  forceOpenSettings: boolean;
  onCloseSettings: () => void;
  onPreferencesChange: (prefs: CookiePreferences) => void;
}

export function CookieConsentBanner({
  forceOpenSettings,
  onCloseSettings,
  onPreferencesChange,
}: CookieConsentBannerProps) {
  const [savedPrefs, setSavedPrefs] = useState<CookiePreferences | null>(() =>
    readCookiePreferences()
  );
  const [bannerVisible, setBannerVisible] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [analyticsDraft, setAnalyticsDraft] = useState<boolean>(
    () => readCookiePreferences()?.analytics ?? false
  );

  // Respect non-intrusive arrival: show unobtrusive banner shortly after load only if undecided
  useEffect(() => {
    if (savedPrefs) return;
    const timer = window.setTimeout(() => {
      setBannerVisible(true);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [savedPrefs]);

  useEffect(() => {
    if (forceOpenSettings) {
      const current = readCookiePreferences();
      setAnalyticsDraft(current?.analytics ?? false);
      setCustomizeOpen(true);
    }
  }, [forceOpenSettings]);

  const applyChoice = (analytics: boolean) => {
    const next = saveCookiePreferences(analytics);
    setSavedPrefs(next);
    setAnalyticsDraft(analytics);
    setBannerVisible(false);
    setCustomizeOpen(false);
    onCloseSettings();
    onPreferencesChange(next);
  };

  const handleCloseModal = () => {
    setCustomizeOpen(false);
    onCloseSettings();
  };

  return (
    <>
      {/* Unobtrusive Corner Banner */}
      {bannerVisible && !customizeOpen && (
        <aside
          aria-label="Cookie and privacy preferences"
          className="no-print fixed right-4 bottom-20 left-4 z-40 max-w-md rounded-2xl border border-line bg-card/95 p-5 shadow-xl backdrop-blur-md sm:right-auto sm:bottom-6 sm:left-6"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Cookie className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="space-y-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-ink">
                  Privacy &amp; Cookie Preferences
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Essential browser storage remembers your light/dark theme and consent choice.
                  Optional analytics only captures referral UTM parameters when you send a contact
                  message.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyChoice(true)}
                  className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover cursor-pointer whitespace-nowrap"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={() => applyChoice(false)}
                  className="rounded-lg border border-line-strong bg-surface-secondary px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface cursor-pointer whitespace-nowrap"
                >
                  Reject Optional
                </button>
                <button
                  type="button"
                  onClick={() => setCustomizeOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink cursor-pointer whitespace-nowrap"
                >
                  <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Customize</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Customize Preferences Modal */}
      {customizeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-settings-title"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={handleCloseModal}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-line bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" />
                <h2
                  id="cookie-settings-title"
                  className="font-display text-lg font-semibold text-ink"
                >
                  Cookie &amp; Privacy Settings
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close privacy settings"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-secondary hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              No third-party ad networks or invasive trackers are loaded on this portfolio. All core
              features work without accepting optional storage.
            </p>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-line bg-surface-secondary/60 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-ink">Essential Storage</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Stores your light/dark theme choice and remembers your cookie consent decision.
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                    Always On
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-surface-secondary/60 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <label
                      htmlFor="cookie-analytics-toggle"
                      className="text-sm font-semibold text-ink cursor-pointer"
                    >
                      Optional Referral &amp; UTM Attribution
                    </label>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Records URL UTM parameters (e.g., LinkedIn or GitHub referral tags) in session
                      storage so I know how visitors discovered this portfolio when they submit the
                      contact form.
                    </p>
                  </div>
                  <input
                    id="cookie-analytics-toggle"
                    type="checkbox"
                    checked={analyticsDraft}
                    onChange={(e) => setAnalyticsDraft(e.target.checked)}
                    className="h-4 w-4 accent-accent cursor-pointer shrink-0"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => applyChoice(false)}
                className="rounded-lg border border-line-strong px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-secondary cursor-pointer"
              >
                Reject Optional
              </button>
              <button
                type="button"
                onClick={() => applyChoice(analyticsDraft)}
                className="rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
