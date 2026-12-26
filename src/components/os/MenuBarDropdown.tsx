import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const OpenMenu = createContext<{ open: string | null; setOpen: (id: string | null) => void }>({
  open: null,
  setOpen: () => undefined,
});

/** One menu open at a time. Once one is open, moving the mouse along the bar opens the next. */
export function MenuBarGroup({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<string | null>(null);
  return <OpenMenu.Provider value={{ open, setOpen }}>{children}</OpenMenu.Provider>;
}

interface MenuBarDropdownProps {
  trigger: ReactNode;
  /** Spoken name for menus that only show an icon. */
  label?: string;
  children: ReactNode;
  align?: 'left' | 'right';
}

export function MenuBarDropdown({ trigger, label, children, align = 'left' }: MenuBarDropdownProps) {
  const id = useId();
  const { open, setOpen } = useContext(OpenMenu);
  const isOpen = open === id;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setOpen(null);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [isOpen, setOpen]);

  return (
    <div
      className="relative"
      ref={ref}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && open && !isOpen) setOpen(id);
      }}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => setOpen(isOpen ? null : id)}
        className={`hover:bg-foreground/10 px-1.5 py-0.5 rounded transition-colors ${isOpen ? 'bg-foreground/10' : ''}`}
      >
        {trigger}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: align === 'right' ? 'top right' : 'top left' }}
            className={`menu-panel ${align === 'right' ? 'right-0' : 'left-0'}`}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('[data-menu-item]')) setOpen(null);
            }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface MenuBarItemProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  icon?: ReactNode;
  shortcut?: string;
  /** Leave the menu open, for switches. */
  stay?: boolean;
}

export function MenuBarItem({ children, onClick, disabled = false, icon, shortcut, stay }: MenuBarItemProps) {
  return (
    <button
      type="button"
      data-menu-item={stay ? undefined : ''}
      onClick={onClick}
      disabled={disabled}
      className="menu-item"
    >
      {icon && <span className="w-4 h-4 flex items-center justify-center">{icon}</span>}
      <span className="flex-1">{children}</span>
      {shortcut && <kbd>{shortcut}</kbd>}
    </button>
  );
}

export function MenuBarDivider() {
  return <div className="h-px bg-foreground/10 mx-2.5" />;
}

export function MenuBarSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="p-1">
      {title && <div className="px-2.5 py-1 text-xs font-semibold text-foreground/60">{title}</div>}
      {children}
    </div>
  );
}
