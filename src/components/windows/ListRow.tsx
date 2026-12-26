import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

interface ListRowProps {
  icon: ReactNode;
  title: string;
  note: string;
  extra?: string;
  selected?: boolean;
  onClick: () => void;
}

/** One line of a list: a sidebar item on a Mac, a settings-style row on a phone. */
export function ListRow({ icon, title, note, extra, selected, onClick }: ListRowProps) {
  return (
    <li>
      <button type="button" className="row" aria-current={selected || undefined} onClick={onClick}>
        <span className="row-icon">{icon}</span>
        <span className="row-text">
          <strong>{title}</strong>
          <small>{note}</small>
          {extra && <small>{extra}</small>}
        </span>
        <ChevronRight className="row-chevron" aria-hidden />
      </button>
    </li>
  );
}
