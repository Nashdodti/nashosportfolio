import { useEffect, useRef } from 'react';
import { WindowId } from '@/types/os';

const apps: WindowId[] = ['resume', 'experience', 'projects', 'about', 'contact'];

/** Reads links such as #projects or #projects/food. */
export function readHash(): { app: WindowId | null; item: string | null } {
  const [app, item] = window.location.hash.slice(1).split('/');
  return apps.includes(app as WindowId) ? { app: app as WindowId, item: item || null } : { app: null, item: null };
}

/**
 * On a phone, the browser's Back button steps out of a project, then out of the app,
 * instead of leaving the site.
 */
export function usePhoneHistory(
  enabled: boolean,
  app: WindowId | null,
  item: string | null,
  onBack: (app: WindowId | null, item: string | null) => void,
) {
  const depth = useRef(0);
  const ignore = useRef(0);
  const wanted = useRef('');
  const callback = useRef(onBack);
  callback.current = onBack;

  useEffect(() => {
    if (!enabled) return;
    const target = app ? (item ? 2 : 1) : 0;
    const hash = app ? `#${app}${item ? `/${item}` : ''}` : '';
    wanted.current = hash;
    try {
      if (window.location.hash === hash) return;
      if (target > depth.current) {
        window.history.pushState(null, '', hash);
        depth.current = target;
      } else if (target < depth.current) {
        const steps = depth.current - target;
        depth.current = target;
        ignore.current += 1;
        window.history.go(-steps);
      } else {
        window.history.replaceState(null, '', hash || window.location.pathname);
      }
    } catch {
      // Some embedded browsers block this. Everything else still works.
    }
  }, [enabled, app, item]);

  useEffect(() => {
    if (!enabled) return;
    const onPop = () => {
      if (ignore.current > 0) {
        ignore.current -= 1;
        if (window.location.hash !== wanted.current) {
          window.history.replaceState(null, '', wanted.current || window.location.pathname);
        }
        return;
      }
      const next = readHash();
      depth.current = next.app ? (next.item ? 2 : 1) : 0;
      callback.current(next.app, next.item);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [enabled]);
}
