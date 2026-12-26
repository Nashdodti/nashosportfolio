import { useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, animate, motion, useDragControls, useMotionValue, usePresence, useTransform } from 'framer-motion';
import { ToolbarSlot, useOS } from '@/hooks/useOS';
import { cx } from '@/lib/cx';

/** Buttons that a window's content puts in its own title bar. */
export function ToolbarActions({ children }: { children: ReactNode }) {
  const slot = useContext(ToolbarSlot);
  return slot ? createPortal(children, slot) : null;
}

const markScrolled = (pane: HTMLElement) =>
  pane.closest('[data-window]')?.toggleAttribute('data-scrolled', pane.scrollTop > 30);

interface PaneProps {
  children: ReactNode;
  className?: string;
  /** Whether scrolling this pane changes the title bar above it. */
  leads?: boolean;
}

/** A scrolling area that slides under the title bar, as it does in Apple's own apps. */
export function Pane({ children, className, leads = true }: PaneProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const pane = ref.current;
    if (!leads || !pane) return;
    markScrolled(pane);
    // When this page goes away, the title bar follows the page underneath again.
    const below = pane.closest('.push')?.querySelector<HTMLElement>('.push-root .pane');
    return () => {
      if (below && below !== pane && below.isConnected) markScrolled(below);
    };
  }, [leads]);

  return (
    <div
      ref={ref}
      className={cx('pane os-scrollbar', className)}
      onScroll={leads ? (e) => markScrolled(e.currentTarget) : undefined}
    >
      {children}
    </div>
  );
}

export function LargeTitle({ children }: { children: ReactNode }) {
  return <h2 className="large-title">{children}</h2>;
}

/** A page that slides in from the right on a phone, and can be swiped back. */
function PushPage({ x, onBack, children }: { x: ReturnType<typeof useMotionValue<number>>; onBack: () => void; children: ReactNode }) {
  const [isPresent, remove] = usePresence();
  const controls = useDragControls();
  const width = window.innerWidth;

  useLayoutEffect(() => {
    if (isPresent) {
      x.set(width);
      const run = animate(x, 0, { type: 'spring', duration: 0.5, bounce: 0 });
      return () => run.stop();
    }
    const run = animate(x, width, { type: 'spring', duration: 0.42, bounce: 0, restDelta: 2 });
    run.then(() => remove?.());
    return () => run.stop();
  }, [isPresent, remove, width, x]);

  return (
    <motion.div
      className="push-page"
      style={{ x }}
      drag="x"
      dragControls={controls}
      dragListener={false}
      dragDirectionLock
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={{ left: 0, right: width }}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest('[data-no-swipe], input, textarea')) controls.start(e);
      }}
      onDragEnd={(_, info) => {
        if (x.get() > width * 0.35 || info.velocity.x > 450) onBack();
        else animate(x, 0, { type: 'spring', duration: 0.4, bounce: 0 });
      }}
    >
      {children}
    </motion.div>
  );
}

interface SplitViewProps {
  list: ReactNode;
  /** The open item, or null when a phone shows only the list. */
  detail: ReactNode | null;
  detailKey: string | null;
  onBack: () => void;
}

/** Side by side on a Mac. On a phone the item slides in over the list. */
export function SplitView({ list, detail, detailKey, onBack }: SplitViewProps) {
  const { isPhone } = useOS();
  const [width] = useState(() => window.innerWidth);
  const x = useMotionValue(detail ? 0 : width);
  const rootX = useTransform(x, [0, width], [-width * 0.28, 0]);
  const shade = useTransform(x, [0, width], [0.16, 0]);

  if (!isPhone) {
    return (
      <div className="split">
        <Pane className="split-side" leads={false}>
          {list}
        </Pane>
        <Pane key={detailKey} className="split-main">
          {detail}
        </Pane>
      </div>
    );
  }

  return (
    <div className="push">
      <motion.div className="push-root" style={{ x: rootX }} aria-hidden={detail ? true : undefined}>
        <Pane>{list}</Pane>
        <motion.div className="push-shade" style={{ opacity: shade }} />
      </motion.div>
      <AnimatePresence initial={false}>
        {detail && (
          <PushPage key="page" x={x} onBack={onBack}>
            <Pane key={detailKey}>{detail}</Pane>
          </PushPage>
        )}
      </AnimatePresence>
    </div>
  );
}
