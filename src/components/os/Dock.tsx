import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion';
import { WindowState, WindowId } from '@/types/os';
import { desktopIcons } from './iconConfig';

interface DockProps {
  windows: WindowState[];
  onIconClick: (id: WindowId, icon: HTMLElement | null) => void;
}

// Base icon size matches .dock-icon-image on desktop (3.35rem).
const BASE_SIZE = 54;
const MAX_SIZE = 82;
// Distance (px) from the cursor at which an icon stops reacting.
const INFLUENCE = 140;

const SPRING = { mass: 0.1, stiffness: 170, damping: 14 };

interface DockIconProps {
  id: WindowId;
  label: string;
  icon: React.ReactNode;
  isOpen: boolean;
  mouseX: MotionValue<number>;
  magnify: boolean;
  onClick: (icon: HTMLElement | null) => void;
}

function DockIcon({ id, label, icon, isOpen, mouseX, magnify, onClick }: DockIconProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const jump = useMotionValue(0);
  const wasOpen = useRef(isOpen);

  // An app bounces in the dock as it starts.
  useEffect(() => {
    if (isOpen && !wasOpen.current && magnify) {
      animate(jump, [0, -26, 0, -11, 0], { duration: 0.78, times: [0, 0.28, 0.56, 0.78, 1], ease: ['easeOut', 'easeIn', 'easeOut', 'easeIn'] });
    }
    wasOpen.current = isOpen;
  }, [isOpen, jump, magnify]);

  // Distance from cursor to this icon's centre, read live so neighbours that
  // are mid-animation still report their true position.
  const distance = useTransform(mouseX, (x) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds || !Number.isFinite(x)) return Infinity;
    return x - (bounds.left + bounds.width / 2);
  });

  const targetSize = useTransform(distance, (d) => {
    if (!magnify || !Number.isFinite(d)) return BASE_SIZE;
    const t = Math.max(0, 1 - Math.abs(d) / INFLUENCE);
    // Cosine ease gives the soft macOS falloff.
    const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
    return BASE_SIZE + (MAX_SIZE - BASE_SIZE) * eased;
  });

  const size = useSpring(targetSize, SPRING);

  return (
    <motion.button
      ref={ref}
      data-dock-icon={id}
      type="button"
      className="dock-icon group touch-manipulation"
      onClick={() => onClick(ref.current?.querySelector<HTMLElement>('.dock-icon-image') ?? null)}
      aria-label={label}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
    >
      <motion.div
        className="dock-icon-image"
        style={magnify ? { width: size, height: size, y: jump } : undefined}
      >
        {icon}
      </motion.div>

      {isOpen && (
        <motion.div
          className="dock-icon-indicator"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      )}

      <div className="dock-tooltip">{label}</div>
    </motion.button>
  );
}

export function Dock({ windows, onIconClick }: DockProps) {
  const openWindowIds = windows.map((w) => w.id);
  const [canHover, setCanHover] = useState(false);
  const reducedMotion = useReducedMotion();
  const magnify = canHover && !reducedMotion;

  // Cursor X in viewport coordinates; Infinity means "not hovering".
  const mouseX = useMotionValue(Infinity);

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHover(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return (
    <div className="dock-wrap">
      <motion.div
        className="dock"
        onPointerMove={(e) => {
          if (magnify) mouseX.set(e.clientX);
        }}
        onPointerLeave={() => mouseX.set(Infinity)}
        initial={{ y: 36, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
      >
        {desktopIcons.map((icon, index) => (
          <motion.div
            key={icon.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.03 }}
          >
            <DockIcon
              id={icon.id}
              label={icon.label}
              icon={icon.icon}
              isOpen={openWindowIds.includes(icon.id)}
              mouseX={mouseX}
              magnify={magnify}
              onClick={(element) => onIconClick(icon.id, element)}
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
