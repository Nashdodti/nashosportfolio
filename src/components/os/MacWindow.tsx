import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { animate, motion, useMotionValue, usePresence, useReducedMotion, useTransform } from 'framer-motion';
import { WindowState } from '@/types/os';
import { DOCK, MENU_BAR, reachable, resized, snapRects, type Edge, type Rect } from '@/lib/geometry';
import { ToolbarSlot } from '@/hooks/useOS';

interface MacWindowProps {
  window: WindowState;
  title: string;
  subtitle?: string;
  isActive: boolean;
  /** Screen position of the icon that was clicked, so the window can grow out of it. */
  origin: DOMRect | null;
  hasSidebar: boolean;
  children: ReactNode;
  onClose: () => void;
  onMinimize: () => void;
  onZoom: () => void;
  onFocus: () => void;
  onPlace: (rect: Rect, restoreRect?: Rect) => void;
}

const edges: Edge[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const glide = { type: 'spring', duration: 0.45, bounce: 0.08 } as const;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The window poured into the dock: `t` runs from 0 (normal) to 1 (fully inside the icon). */
function genie(t: number, win: Rect, icon: DOMRect) {
  const drop = Math.max(icon.top - win.y, win.height * 0.6);
  const reach = smooth(clamp01(t / 0.45));
  const fall = smooth(clamp01((t - 0.28) / 0.72));

  const topY = fall * drop;
  const bottomY = win.height + reach * (drop - win.height);
  const scaleY = Math.max(0.001, (bottomY - topY) / win.height);

  // Shift sideways just enough for the icon to sit under the window.
  const centre = icon.left + icon.width / 2;
  const shift = reach * (Math.min(0, centre - icon.width / 2 - win.x) + Math.max(0, centre + icon.width / 2 - win.x - win.width));

  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= 14; i++) {
    const v = i / 14;
    const depth = smooth(clamp01((topY + v * (bottomY - topY)) / drop)) * reach;
    const l = (mix(win.x, icon.left, depth) - win.x - shift) / win.width;
    const r = (mix(win.x + win.width, icon.right, depth) - win.x - shift) / win.width;
    left.push(`${(l * 100).toFixed(2)}% ${(v * 100).toFixed(2)}%`);
    right.unshift(`${(r * 100).toFixed(2)}% ${(v * 100).toFixed(2)}%`);
  }
  return {
    transform: `translate(${shift}px, ${topY}px) scaleY(${scaleY})`,
    clipPath: `polygon(${[...left, ...right].join(',')})`,
  };
}

export function MacWindow({
  window: state,
  title,
  subtitle,
  isActive,
  origin,
  hasSidebar,
  children,
  onClose,
  onMinimize,
  onZoom,
  onFocus,
  onPlace,
}: MacWindowProps) {
  const { id, rect, restoreRect, isMinimized, zIndex } = state;
  const reduced = useReducedMotion();
  const [isPresent, remove] = usePresence();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [preview, setPreview] = useState<Rect | null>(null);
  const [hidden, setHidden] = useState(isMinimized);

  const x = useMotionValue(rect.x);
  const y = useMotionValue(rect.y);
  const width = useMotionValue(rect.width);
  const height = useMotionValue(rect.height);

  // Opening and closing.
  const show = useMotionValue(0);
  const from = useRef({ x: 0, y: 0 });
  const innerX = useTransform(show, (v) => from.current.x * (1 - v));
  const innerY = useTransform(show, (v) => from.current.y * (1 - v));
  const scale = useTransform(show, (v) => (from.current.x || from.current.y ? mix(0.12, 1, v) : mix(0.94, 1, v)));
  const opacity = useTransform(show, (v) => clamp01(v * 2.4));

  useLayoutEffect(() => {
    if (isPresent) {
      if (origin) {
        from.current = {
          x: origin.left + origin.width / 2 - (rect.x + rect.width / 2),
          y: origin.top + origin.height / 2 - (rect.y + rect.height / 2),
        };
      }
      const run = animate(show, 1, reduced ? { duration: 0 } : { type: 'spring', duration: 0.48, bounce: 0.1 });
      return () => run.stop();
    }
    from.current = { x: 0, y: 0 };
    const run = animate(show, 0, { duration: reduced ? 0 : 0.16, ease: 'easeOut' });
    run.then(() => remove?.());
    return () => run.stop();
    // Runs when the window appears and when it leaves, not when it moves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPresent]);

  // Follow the stored position: after a snap, a zoom or a browser resize.
  const settle = useCallback(
    (to: Rect) => {
      const how = reduced ? { duration: 0 } : glide;
      animate(x, to.x, how);
      animate(y, to.y, how);
      animate(width, to.width, how);
      animate(height, to.height, how);
    },
    [height, reduced, width, x, y],
  );
  useEffect(() => settle(rect), [rect, settle]);

  // Minimising.
  const pour = useMotionValue(isMinimized ? 1 : 0);
  const body = useRef<HTMLDivElement>(null);
  const wasMinimized = useRef(isMinimized);
  useEffect(() => {
    if (wasMinimized.current === isMinimized) return;
    wasMinimized.current = isMinimized;
    setHidden(false);
    const run = animate(pour, isMinimized ? 1 : 0, {
      duration: reduced ? 0 : 0.52,
      ease: isMinimized ? [0.45, 0.05, 0.75, 0.9] : [0.2, 0.3, 0.4, 1],
    });
    run.then(() => setHidden(isMinimized));
    return () => run.stop();
  }, [isMinimized, pour, reduced]);

  useEffect(
    () =>
      pour.on('change', (t) => {
        const el = body.current;
        if (!el) return;
        const icon = document.querySelector(`[data-dock-icon="${id}"]`)?.getBoundingClientRect();
        if (t <= 0.001 || !icon) {
          el.style.transform = '';
          el.style.clipPath = '';
          return;
        }
        const shape = genie(t, { x: x.get(), y: y.get(), width: width.get(), height: height.get() }, icon);
        el.style.transform = shape.transform;
        el.style.clipPath = shape.clipPath;
      }),
    [height, id, pour, width, x, y],
  );

  const track = (e: PointerEvent, move: (dx: number, dy: number, ev: globalThis.PointerEvent) => void, end: () => void) => {
    const start = { x: e.clientX, y: e.clientY };
    const onMove = (ev: globalThis.PointerEvent) => move(ev.clientX - start.x, ev.clientY - start.y, ev);
    const onEnd = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      document.documentElement.classList.remove('is-dragging');
      end();
    };
    document.documentElement.classList.add('is-dragging');
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  };

  const startMove = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button, a, input')) return;
    let base = { x: x.get(), y: y.get() };
    let restore = restoreRect;
    let snap: Rect | null = null;
    let moved = false;
    const grab = (e.clientX - x.get()) / width.get();

    track(
      e,
      (dx, dy, ev) => {
        if (!moved && Math.hypot(dx, dy) < 4) return;
        if (!moved) {
          moved = true;
          for (const v of [x, y, width, height]) v.stop();
          // Pulling a filled or snapped window away gives it its old size back, under the cursor.
          if (restore) {
            animate(width, restore.width, glide);
            animate(height, restore.height, glide);
            base = { x: e.clientX - restore.width * grab, y: base.y };
          }
        }
        x.set(base.x + dx);
        y.set(Math.min(Math.max(base.y + dy, MENU_BAR), window.innerHeight - DOCK - 40));

        const zones = snapRects();
        const next = ev.clientX < 12 ? zones.left : ev.clientX > window.innerWidth - 12 ? zones.right : ev.clientY < MENU_BAR + 4 ? zones.fill : null;
        if (next?.x !== snap?.x || next?.width !== snap?.width) setPreview(next);
        snap = next;
      },
      () => {
        if (!moved) return;
        setPreview(null);
        const size = restore ?? { width: width.get(), height: height.get() };
        const here = { x: x.get(), y: y.get(), width: size.width, height: size.height };
        if (snap) onPlace(snap, { ...here, y: Math.max(here.y, MENU_BAR + 40) });
        else {
          const to = reachable(here);
          onPlace(to);
          settle(to);
        }
        restore = undefined;
      },
    );
  };

  const startResize = (e: PointerEvent, edge: Edge) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    onFocus();
    const start = { x: x.get(), y: y.get(), width: width.get(), height: height.get() };
    let now = start;
    track(
      e,
      (dx, dy) => {
        now = resized(start, edge, dx, dy);
        x.set(now.x);
        y.set(now.y);
        width.set(now.width);
        height.set(now.height);
      },
      () => {
        if (now !== start) onPlace(now);
      },
    );
  };

  return (
    <>
      {preview && (
        <motion.div
          className="snap-preview"
          style={{ left: preview.x, top: preview.y, width: preview.width, height: preview.height, zIndex }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18 }}
        />
      )}
      <motion.div
        className="mac-window"
        role="dialog"
        aria-label={title}
        aria-hidden={isMinimized}
        data-window={id}
        data-active={isActive || undefined}
        style={{ x, y, width, height, zIndex, visibility: hidden ? 'hidden' : 'visible', pointerEvents: isMinimized ? 'none' : 'auto' }}
        onPointerDown={onFocus}
      >
        <div ref={body} className="mac-window-pour">
          <motion.div
            className="os-window"
            data-sidebar={hasSidebar || undefined}
            style={{ x: innerX, y: innerY, scale, opacity }}
          >
            <header className="os-window-header" onPointerDown={startMove} onDoubleClick={(e) => !(e.target as HTMLElement).closest('button, a') && onZoom()}>
              <div className="lights">
                <button type="button" onClick={onClose} className="window-control window-control-close" aria-label="Close" />
                <button type="button" onClick={onMinimize} className="window-control window-control-minimize" aria-label="Minimize" />
                <button
                  type="button"
                  onClick={onZoom}
                  className="window-control window-control-maximize"
                  aria-label={restoreRect ? 'Restore window' : 'Maximize'}
                />
              </div>
              <div className="os-window-title">
                <span>{title}</span>
                {subtitle && <small>{subtitle}</small>}
              </div>
              <div ref={setSlot} className="os-window-actions" />
            </header>
            <div className="os-window-body">
              <ToolbarSlot.Provider value={slot}>{children}</ToolbarSlot.Provider>
            </div>
          </motion.div>
        </div>
        {edges.map((edge) => (
          <span key={edge} className={`resize resize-${edge}`} onPointerDown={(e) => startResize(e, edge)} aria-hidden />
        ))}
      </motion.div>
    </>
  );
}
