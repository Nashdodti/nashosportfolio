import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { animate, motion, useMotionTemplate, useMotionValue, usePresence, useReducedMotion } from 'framer-motion';
import { WindowId } from '@/types/os';
import { ToolbarSlot } from '@/hooks/useOS';

interface PhoneAppProps {
  id: WindowId;
  title: string;
  icon: ReactNode;
  /** The icon this app grows out of and shrinks back into. */
  origin: { rect: DOMRect; element: HTMLElement | null } | null;
  /** The name of the page to go back to, when a project or job is open. */
  backLabel?: string;
  heading: string;
  instant?: boolean;
  onBack: () => void;
  onClose: () => void;
  children: ReactNode;
}

const OPEN = { x: 0, y: 0, scale: 1, right: 0, bottom: 0, radius: 0 };

export function PhoneApp({ id, title, icon, origin, backLabel, heading, instant, onBack, onClose, children }: PhoneAppProps) {
  const [isPresent, remove] = usePresence();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const right = useMotionValue(0);
  const bottom = useMotionValue(0);
  const radius = useMotionValue(0);
  const cover = useMotionValue(0);
  const opacity = useMotionValue(1);
  const clipPath = useMotionTemplate`inset(0px ${right}px ${bottom}px 0px round ${radius}px)`;

  const values = { x, y, scale, right, bottom, radius };
  const to = (target: typeof OPEN, how: object) =>
    (Object.keys(target) as (keyof typeof OPEN)[]).map((key) => animate(values[key], target[key], how));

  /** The whole app squeezed into its icon: a square cut of the screen, shrunk to icon size. */
  const asIcon = () => {
    const W = window.innerWidth;
    const H = root.current?.offsetHeight ?? window.innerHeight;
    const side = Math.min(W, H);
    const box = origin?.rect ?? new DOMRect(W / 2 - 30, H - 130, 60, 60);
    return { x: box.left, y: box.top, scale: box.width / side, right: W - side, bottom: H - side, radius: side * 0.225 };
  };

  useLayoutEffect(() => {
    const element = origin?.element;

    if (isPresent) {
      if (instant) return;
      if (reduced) {
        opacity.set(0);
        const run = animate(opacity, 1, { duration: 0.2 });
        return () => run.stop();
      }
      const start = asIcon();
      (Object.keys(start) as (keyof typeof OPEN)[]).forEach((key) => values[key].set(start[key]));
      cover.set(1);
      if (element) element.style.visibility = 'hidden';
      const runs = [
        ...to(OPEN, { type: 'spring', duration: 0.52, bounce: 0 }),
        animate(cover, 0, { duration: 0.24, delay: 0.04, ease: 'easeOut' }),
      ];
      return () => runs.forEach((run) => run.stop());
    }

    const done = () => {
      if (element) element.style.visibility = '';
      remove?.();
    };
    if (reduced) {
      const run = animate(opacity, 0, { duration: 0.18 });
      run.then(done);
      return () => run.stop();
    }
    const runs = [
      ...to(asIcon(), { type: 'spring', duration: 0.5, bounce: 0.14, restDelta: 0.002 }),
      animate(cover, 1, { duration: 0.22, delay: 0.08, ease: 'easeIn' }),
    ];
    const timer = window.setTimeout(done, 470);
    return () => {
      window.clearTimeout(timer);
      runs.forEach((run) => run.stop());
    };
    // Runs when the app opens and when it closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPresent]);

  // Always give the icon back, even if the app is swapped for another one half way.
  useLayoutEffect(() => {
    const element = origin?.element;
    return () => {
      if (element) element.style.visibility = '';
    };
  }, [origin]);

  // Swipe up on the bar at the bottom to go home.
  const drag = useRef<{ x: number; y: number; at: number; lastY: number; speed: number; moved: boolean } | null>(null);

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, lastY: e.clientY, speed: 0, moved: false };
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const up = Math.max(0, d.y - e.clientY);
    const side = e.clientX - d.x;
    if (!d.moved && up < 5) return;
    d.moved = true;
    const passed = Math.max(1, e.timeStamp - d.at);
    d.speed = d.speed * 0.5 + ((d.lastY - e.clientY) / passed) * 0.5;
    d.at = e.timeStamp;
    d.lastY = e.clientY;

    const W = window.innerWidth;
    const H = root.current?.offsetHeight ?? window.innerHeight;
    const size = 1 - 0.55 * Math.min(1, up / (H * 0.75));
    scale.set(size);
    x.set((W * (1 - size)) / 2 + side * 0.7);
    y.set(H * (1 - size) - up * 0.42);
    radius.set(Math.min(46, up * 0.7));
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    const travelled = d.y - d.lastY;
    if (d.speed > 0.25 || travelled > window.innerHeight * 0.16) onClose();
    else to(OPEN, { type: 'spring', duration: 0.42, bounce: 0 });
  };

  return (
    <motion.div
      ref={root}
      className="phone-app"
      role="dialog"
      aria-label={title}
      data-window={id}
      data-detail={backLabel ? '' : undefined}
      style={{ x, y, scale, clipPath, opacity, pointerEvents: isPresent ? 'auto' : 'none' }}
    >
      <header className="phone-nav">
        {backLabel ? (
          <button type="button" className="phone-back" onClick={onBack}>
            <Chevron /> {backLabel}
          </button>
        ) : (
          <button type="button" className="phone-back" onClick={onClose}>
            <Chevron /> Home
          </button>
        )}
        <span className="phone-nav-title">{heading}</span>
        <div ref={setSlot} className="os-window-actions" />
      </header>

      <div className="phone-body">
        <ToolbarSlot.Provider value={slot}>{children}</ToolbarSlot.Provider>
      </div>

      <button
        type="button"
        className="home-bar"
        aria-label="Go to home screen"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClick={(e) => {
          // A tap works too. After a swipe the app is already on its way.
          if (e.detail === 0 || scale.get() > 0.995) onClose();
        }}
      />

      <motion.div className="phone-app-cover" style={{ opacity: cover }} aria-hidden>
        {icon}
      </motion.div>
    </motion.div>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 12 20" width="11" height="19" aria-hidden>
      <path d="M10 2 2.5 10 10 18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
