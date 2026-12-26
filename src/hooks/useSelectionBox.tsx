import { useState, type PointerEvent } from 'react';

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The see-through rectangle you get by dragging across an empty Mac desktop. */
export function useSelectionBox() {
  const [box, setBox] = useState<Box | null>(null);

  const start = (e: PointerEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget || e.pointerType !== 'mouse' || e.button !== 0) return;
    const { clientX: x0, clientY: y0 } = e;
    const move = (ev: globalThis.PointerEvent) =>
      setBox({
        left: Math.min(x0, ev.clientX),
        top: Math.min(y0, ev.clientY),
        width: Math.abs(ev.clientX - x0),
        height: Math.abs(ev.clientY - y0),
      });
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      setBox(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };

  return { start, box: box && <div className="selection-box" style={box} aria-hidden /> };
}
