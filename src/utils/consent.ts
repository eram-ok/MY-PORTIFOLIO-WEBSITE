import { CookiePreferences, UtmAttribution } from '../types/portfolio';

const CONSENT_STORAGE_KEY = 'portfolio-cookie-consent-v1';
const UTM_STORAGE_KEY = 'portfolio-utm-attribution-v1';

export function readCookiePreferences(): CookiePreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.analytics !== 'boolean') return null;
    return {
      essential: true,
      analytics: parsed.analytics,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveCookiePreferences(analytics: boolean): CookiePreferences {
  const prefs: CookiePreferences = {
    essential: true,
    analytics,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
    if (analytics) {
      captureUtmIfConsented(true);
    } else {
      window.sessionStorage.removeItem(UTM_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return prefs;
}

export function captureUtmIfConsented(hasConsent?: boolean): UtmAttribution | null {
  if (typeof window === 'undefined') return null;
  const consented = hasConsent ?? readCookiePreferences()?.analytics === true;
  if (!consented) return null;

  try {
    const params = new URLSearchParams(window.location.search);
    const utm_source = params.get('utm_source')?.trim().slice(0, 80) || undefined;
    const utm_medium = params.get('utm_medium')?.trim().slice(0, 80) || undefined;
    const utm_campaign = params.get('utm_campaign')?.trim().slice(0, 80) || undefined;
    const utm_content = params.get('utm_content')?.trim().slice(0, 80) || undefined;

    if (utm_source || utm_medium || utm_campaign || utm_content) {
      const payload: UtmAttribution = {
        utm_source,
        utm_medium,
        utm_campaign,
        utm_content,
        landing_path: window.location.pathname,
      };
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(payload));
      return payload;
    }

    const existing = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return existing ? (JSON.parse(existing) as UtmAttribution) : null;
  } catch {
    return null;
  }
}

export function getConsentedUtmAttribution(): UtmAttribution | null {
  const prefs = readCookiePreferences();
  if (!prefs?.analytics) return null;
  return captureUtmIfConsented(true);
}
