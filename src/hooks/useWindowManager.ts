import { useCallback, useEffect, useState } from 'react';
import { WindowId, WindowState } from '@/types/os';
import { area, openingRect, reachable, snapRects, type Rect } from '@/lib/geometry';

const top = (windows: WindowState[]) => windows.reduce((max, w) => Math.max(max, w.zIndex), 10);

const create = (id: WindowId, windows: WindowState[]): WindowState => ({
  id,
  isMinimized: false,
  zIndex: top(windows) + 1,
  rect: openingRect(id, windows.length),
});

export function useWindowManager(initial: WindowId | null = null) {
  const [windows, setWindows] = useState<WindowState[]>(() => (initial ? [create(initial, [])] : []));

  const patch = useCallback((id: WindowId, change: (w: WindowState, all: WindowState[]) => Partial<WindowState>) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...change(w, prev) } : w)));
  }, []);

  /** `alone` closes everything else first. A phone shows one app at a time. */
  const openWindow = useCallback((id: WindowId, alone = false) => {
    setWindows((prev) => {
      const kept = alone ? prev.filter((w) => w.id === id) : prev;
      return kept.some((w) => w.id === id)
        ? kept.map((w) => (w.id === id ? { ...w, isMinimized: false, zIndex: top(prev) + 1 } : w))
        : [...kept, create(id, kept)];
    });
  }, []);

  const closeWindow = useCallback((id: WindowId) => setWindows((prev) => prev.filter((w) => w.id !== id)), []);
  const closeAll = useCallback(() => setWindows([]), []);
  const minimizeWindow = useCallback((id: WindowId) => patch(id, () => ({ isMinimized: true })), [patch]);

  const focusWindow = useCallback(
    (id: WindowId) => patch(id, (w, all) => (w.zIndex === top(all) ? {} : { zIndex: top(all) + 1 })),
    [patch],
  );

  const placeWindow = useCallback(
    (id: WindowId, rect: Rect, restoreRect?: Rect) => patch(id, () => ({ rect: reachable(rect), restoreRect })),
    [patch],
  );

  const zoomWindow = useCallback(
    (id: WindowId) =>
      patch(id, (w) =>
        w.restoreRect
          ? { rect: reachable(w.restoreRect), restoreRect: undefined }
          : { rect: snapRects().fill, restoreRect: w.rect },
      ),
    [patch],
  );

  // Keep windows a sensible size and within reach when the browser is resized.
  useEffect(() => {
    const fit = () => {
      const a = area();
      setWindows((prev) =>
        prev.map((w) => ({
          ...w,
          rect: reachable({
            ...w.rect,
            width: Math.min(w.rect.width, a.width),
            height: Math.min(w.rect.height, a.height),
          }),
        })),
      );
    };
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const activeWindow =
    windows.filter((w) => !w.isMinimized).sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null;

  return {
    windows,
    activeWindow,
    openWindow,
    closeWindow,
    closeAll,
    minimizeWindow,
    zoomWindow,
    focusWindow,
    placeWindow,
  };
}
