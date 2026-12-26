import { useState } from 'react';
import { Airplay, Bluetooth, Moon, Sun, Volume2, Wifi, type LucideIcon } from 'lucide-react';
import { useOS } from '@/hooks/useOS';
import { shareSite } from '@/lib/actions';

interface TileProps {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick: () => void;
}

function Tile({ icon: Icon, label, active, onClick }: TileProps) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className="cc-tile">
      <span className={active ? 'is-on' : ''}>
        <Icon className="h-4 w-4" />
      </span>
      {label}
    </button>
  );
}

function Slider({ icon: Icon, label, value, min = 0, onChange }: { icon: LucideIcon; label: string; value: number; min?: number; onChange: (value: number) => void }) {
  return (
    <label className="cc-slider" style={{ '--fill': `${((value - min) / (100 - min)) * 100}%` } as React.CSSProperties}>
      <span className="sr-only">{label}</span>
      <input type="range" min={min} max={100} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <Icon className="h-4 w-4" aria-hidden />
    </label>
  );
}

export function ControlCenterMenu() {
  const { dark, toggleDark, brightness, setBrightness } = useOS();
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(true);
  const [volume, setVolume] = useState(60);

  return (
    <div className="min-w-[290px] space-y-2.5 p-3">
      <div className="grid grid-cols-2 gap-2.5">
        <Tile icon={Wifi} label="Wi-Fi" active={wifi} onClick={() => setWifi(!wifi)} />
        <Tile icon={Bluetooth} label="Bluetooth" active={bluetooth} onClick={() => setBluetooth(!bluetooth)} />
        <Tile icon={Moon} label="Dark Mode" active={dark} onClick={toggleDark} />
        <Tile icon={Airplay} label="Share" onClick={shareSite} />
      </div>
      <Slider icon={Sun} label="Brightness" value={brightness} min={20} onChange={setBrightness} />
      <Slider icon={Volume2} label="Volume" value={volume} onChange={setVolume} />
    </div>
  );
}
