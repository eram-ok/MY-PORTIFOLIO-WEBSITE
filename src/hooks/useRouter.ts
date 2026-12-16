import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { type: 'home' }
  | { type: 'project'; id: string }
  | { type: 'article'; id: string }
  | { type: 'not-found'; path: string };

export function parseRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/' || normalized === '/index.html') {
    return { type: 'home' };
  }
  const projectMatch = normalized.match(/^\/projects\/([^/]+)$/);
  if (projectMatch) {
    return { type: 'project', id: decodeURIComponent(projectMatch[1]) };
  }
  const articleMatch = normalized.match(/^\/articles\/([^/]+)$/);
  if (articleMatch) {
    return { type: 'article', id: decodeURIComponent(articleMatch[1]) };
  }
  return { type: 'not-found', path: normalized };
}

export function useRouter() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, hash?: string) => {
    if (typeof window === 'undefined') return;
    const cleanHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : '';
    const targetUrl = `${to}${cleanHash}`;
    if (window.location.pathname !== to || window.location.hash !== cleanHash) {
      try {
        window.history.pushState({}, '', targetUrl);
      } catch {
        // Fallback to in-memory route state if history API is restricted
      }
      setPathname(to);
    }

    if (hash) {
      const id = hash.replace(/^#/, '');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return {
    pathname,
    route: parseRoute(pathname),
    navigate,
  };
}
