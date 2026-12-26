import { useEffect, useState, type CSSProperties } from 'react';
import { profile } from '@/data/portfolio';

const read = () => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: profile.timeZone,
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  }).formatToParts(new Date());
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { h: get('hour') % 12, m: get('minute'), s: get('second') + new Date().getMilliseconds() / 1000 };
};

/** The live time where Nash is. The hands turn in CSS, so nothing redraws every second. */
export function ClockWidget() {
  const [start] = useState(read);
  const [text, setText] = useState('');

  useEffect(() => {
    const tick = () =>
      setText(new Date().toLocaleTimeString('en-US', { timeZone: profile.timeZone, hour: 'numeric', minute: '2-digit' }));
    tick();
    const timer = window.setInterval(tick, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const hand = (degrees: number, seconds: number) =>
    ({ '--from': `${degrees}deg`, transform: `rotate(${degrees}deg)`, animationDuration: `${seconds}s` }) as CSSProperties;

  return (
    <section className="widget widget-clock" aria-label={`Time in ${profile.city}: ${text}`}>
      <svg viewBox="-50 -50 100 100" aria-hidden>
        <circle r="49" fill="#fff" />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} y1="-44" y2={i % 3 ? -40 : -37} transform={`rotate(${i * 30})`} stroke="#1c1c1e" strokeWidth={i % 3 ? 1.6 : 2.6} strokeLinecap="round" />
        ))}
        <g className="hand" style={hand(start.h * 30 + start.m / 2, 43200)}>
          <line y1="4" y2="-23" stroke="#1c1c1e" strokeWidth="4.6" strokeLinecap="round" />
        </g>
        <g className="hand" style={hand(start.m * 6 + start.s / 10, 3600)}>
          <line y1="5" y2="-35" stroke="#1c1c1e" strokeWidth="3.4" strokeLinecap="round" />
        </g>
        <g className="hand" style={hand(start.s * 6, 60)}>
          <line y1="9" y2="-39" stroke="#ff9500" strokeWidth="1.4" strokeLinecap="round" />
        </g>
        <circle r="2.6" fill="#ff9500" />
      </svg>
      <p>
        <strong>{profile.city}</strong> {text}
      </p>
    </section>
  );
}
