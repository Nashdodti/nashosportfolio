import { useCallback, useRef, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { WindowId } from '@/types/os';

interface DesktopIconProps {
  id: WindowId;
  label: string;
  icon: React.ReactNode;
  isSelected: boolean;
  onSelect: () => void;
  onOpen: (icon: HTMLElement | null) => void;
}

export function DesktopIcon({ 
  id, 
  label, 
  icon, 
  isSelected, 
  onSelect, 
  onOpen
}: DesktopIconProps) {
  const image = useRef<HTMLDivElement>(null);
  const open = useCallback(() => onOpen(image.current), [onOpen]);

  const handleClick = useCallback((e: MouseEvent) => {
    // One tap opens on a touch screen, and so does the keyboard (detail is 0).
    if (e.detail === 0 || window.matchMedia('(max-width: 767px), (pointer: coarse)').matches) {
      open();
      return;
    }
    onSelect();
  }, [onSelect, open]);

  return (
    <motion.button
      type="button"
      className={`desktop-icon touch-manipulation ${isSelected ? 'selected' : ''}`}
      onClick={handleClick}
      onDoubleClick={open}
      data-home-icon={id}
      aria-label={`Open ${label}`}
      whileTap={{ scale: 0.92 }}
    >
      <div ref={image} className="desktop-icon-image">
        {icon}
      </div>
      <span className="desktop-icon-label">
        {label}
      </span>
    </motion.button>
  );
}
