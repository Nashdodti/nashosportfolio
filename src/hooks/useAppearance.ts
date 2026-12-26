import { useCallback, useEffect, useState } from 'react';

const KEY = 'nash-os-dark';

function saved() {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function useAppearance() {
  const [dark, setDark] = useState(saved);
  const [brightness, setBrightness] = useState(100);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(KEY, dark ? '1' : '0');
    } catch {
      // Not remembered, but it still applies to this visit.
    }
  }, [dark]);

  const toggleDark = useCallback(() => setDark((prev) => !prev), []);

  return { dark, toggleDark, brightness, setBrightness };
}
