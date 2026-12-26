import type { Rect } from '@/lib/geometry';

export type WindowId = 'resume' | 'experience' | 'projects' | 'about' | 'contact';

export interface WindowState {
  id: WindowId;
  isMinimized: boolean;
  zIndex: number;
  rect: Rect;
  /** Where to go back to after the window was filled or snapped to a side. */
  restoreRect?: Rect;
}
