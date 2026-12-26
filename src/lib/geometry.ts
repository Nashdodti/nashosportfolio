import { WindowId } from '@/types/os';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const MENU_BAR = 32;
/** Space kept for the dock at the bottom of the screen. */
export const DOCK = 92;
export const MIN = { width: 460, height: 300 };
const GAP = 8;

const sizes: Record<WindowId, { width: number; height: number }> = {
  resume: { width: 800, height: 640 },
  experience: { width: 860, height: 560 },
  projects: { width: 940, height: 640 },
  about: { width: 820, height: 640 },
  contact: { width: 740, height: 500 },
};

const between = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

export const area = (): Rect => ({
  x: GAP,
  y: MENU_BAR + GAP,
  width: window.innerWidth - GAP * 2,
  height: window.innerHeight - MENU_BAR - DOCK - GAP,
});

export const snapRects = (): Record<'left' | 'right' | 'fill', Rect> => {
  const a = area();
  const half = (a.width - GAP) / 2;
  return {
    fill: a,
    left: { ...a, width: half },
    right: { ...a, x: a.x + half + GAP, width: half },
  };
};

/** New windows open in the middle, each one a small step down and right of the last. */
export function openingRect(id: WindowId, openCount: number): Rect {
  const a = area();
  const width = Math.min(sizes[id].width, a.width);
  const height = Math.min(sizes[id].height, a.height);
  const step = (openCount % 5) * 30;
  return {
    x: between(a.x + (a.width - width) / 2 + step, a.x, a.x + a.width - width),
    y: between(a.y + (a.height - height) / 2 + step, a.y, a.y + a.height - height),
    width,
    height,
  };
}

/** A window may hang off an edge, like on a Mac, but its title bar always stays within reach. */
export function reachable(rect: Rect): Rect {
  const keep = 140;
  return {
    ...rect,
    x: between(rect.x, keep - rect.width, window.innerWidth - keep),
    y: between(rect.y, MENU_BAR, window.innerHeight - DOCK - 40),
  };
}

export type Edge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export function resized(start: Rect, edge: Edge, dx: number, dy: number): Rect {
  const r = { ...start };
  if (edge.includes('e')) r.width = Math.max(MIN.width, start.width + dx);
  if (edge.includes('s')) r.height = between(start.height + dy, MIN.height, window.innerHeight - start.y - GAP);
  if (edge.includes('w')) {
    r.width = Math.max(MIN.width, start.width - dx);
    r.x = start.x + start.width - r.width;
  }
  if (edge.includes('n')) {
    r.height = between(start.height - dy, MIN.height, start.y + start.height - MENU_BAR);
    r.y = start.y + start.height - r.height;
  }
  return r;
}
