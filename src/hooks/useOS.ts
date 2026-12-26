import { createContext, useContext } from 'react';
import { WindowId } from '@/types/os';

export interface OS {
  isPhone: boolean;
  dark: boolean;
  brightness: number;
  activeWindow: WindowId | null;
  /** Which project or job is open inside each window. */
  detail: Partial<Record<WindowId, string | null>>;
  openApp: (id: WindowId, item?: string) => void;
  closeApp: (id: WindowId) => void;
  closeAll: () => void;
  minimizeApp: (id: WindowId) => void;
  zoomApp: (id: WindowId) => void;
  showItem: (id: WindowId, item: string | null) => void;
  openSearch: () => void;
  toggleDark: () => void;
  setBrightness: (value: number) => void;
}

export const OSContext = createContext<OS | null>(null);

/** Where a window's content can put its own title bar buttons. */
export const ToolbarSlot = createContext<HTMLElement | null>(null);

export function useOS() {
  const os = useContext(OSContext);
  if (!os) throw new Error('useOS must be used inside the desktop');
  return os;
}
