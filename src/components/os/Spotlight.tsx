import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, Github, Linkedin, Moon, Search, Share2 } from 'lucide-react';
import { jobs, profile, projects, skills, summary, about } from '@/data/portfolio';
import { useOS } from '@/hooks/useOS';
import { copyEmail, shareSite, visit } from '@/lib/actions';
import { desktopIcons } from './iconConfig';
import { ProjectIcon, Monogram } from './icons/TileIcons';

interface Result {
  id: string;
  group: string;
  title: string;
  note?: string;
  words?: string;
  icon: ReactNode;
  run: () => void;
}

export function Spotlight({ onClose }: { onClose: () => void }) {
  const os = useOS();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  const everything = useMemo<Result[]>(() => {
    const words: Record<string, string> = {
      resume: `cv skills education ${skills.join(' ')} ${summary.join(' ')}`,
      about: `${about.toolkit} ${about.offDuty}`,
      contact: 'email phone linkedin github hire terminal',
    };
    const glyph = 'h-[18px] w-[18px]';
    return [
      ...desktopIcons.map((app) => ({
        id: app.id,
        group: 'Apps',
        title: app.label,
        words: words[app.id],
        icon: app.icon,
        run: () => os.openApp(app.id),
      })),
      ...projects.map((p) => ({
        id: `project-${p.id}`,
        group: 'Projects',
        title: p.title,
        note: p.category,
        words: `${p.problem} ${p.approach} ${p.results} ${p.tools.join(' ')}`,
        icon: <ProjectIcon project={p} />,
        run: () => os.openApp('projects', p.id),
      })),
      ...jobs.map((j) => ({
        id: `job-${j.id}`,
        group: 'Experience',
        title: j.company,
        note: j.role,
        words: `${j.location} ${j.achievements.join(' ')}`,
        icon: <Monogram name={j.company} color={j.color} />,
        run: () => os.openApp('experience', j.id),
      })),
      { id: 'copy', group: 'Actions', title: 'Copy email address', words: 'mail contact', icon: <Copy className={glyph} />, run: copyEmail },
      { id: 'pdf', group: 'Actions', title: 'Open resume PDF', words: 'cv download', icon: <Download className={glyph} />, run: () => visit(profile.resumePdf) },
      { id: 'share', group: 'Actions', title: 'Share this site', words: 'link', icon: <Share2 className={glyph} />, run: shareSite },
      { id: 'linkedin', group: 'Actions', title: 'LinkedIn', icon: <Linkedin className={glyph} />, run: () => visit(profile.linkedin) },
      { id: 'github', group: 'Actions', title: 'GitHub', words: 'code', icon: <Github className={glyph} />, run: () => visit(profile.github) },
      { id: 'dark', group: 'Actions', title: os.dark ? 'Use light mode' : 'Use dark mode', words: 'theme appearance night', icon: <Moon className={glyph} />, run: os.toggleDark },
    ];
  }, [os]);

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length
    ? everything
        .filter((r) => terms.every((t) => `${r.title} ${r.note ?? ''} ${r.words ?? ''}`.toLowerCase().includes(t)))
        // Matches in the name come before matches in the small print.
        .sort((a, b) => Number(terms.every((t) => b.title.toLowerCase().includes(t))) - Number(terms.every((t) => a.title.toLowerCase().includes(t))))
    : everything.filter((r) => r.group === 'Apps');

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const choose = (result?: Result) => {
    if (!result) return;
    onClose();
    result.run();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((prev) => (results.length ? (prev + step + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
    }
  };

  return (
    <motion.div
      className="spotlight-layer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="spotlight"
        role="dialog"
        aria-label="Search"
        initial={{ scale: 0.96, y: -8 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.98 }}
        transition={{ type: 'spring', duration: 0.32, bounce: 0.15 }}
        onKeyDown={onKeyDown}
      >
        <div className="spotlight-field">
          <Search className="h-5 w-5 shrink-0 opacity-60" aria-hidden />
          <input
            // The person just asked for search, so typing should work straight away.
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder="Search"
            aria-label="Search projects, jobs and skills"
            role="combobox"
            aria-expanded
            aria-controls="spotlight-results"
            aria-activedescendant={results[active] ? `spot-${results[active].id}` : undefined}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
          />
          <button type="button" className="spotlight-cancel" onClick={onClose}>
            Cancel
          </button>
        </div>
        <ul ref={list} id="spotlight-results" role="listbox" aria-label="Results" className="os-scrollbar">
          {results.map((r, i) => (
            <li
              key={r.id}
              id={`spot-${r.id}`}
              role="option"
              aria-selected={i === active}
              onPointerMove={(e) => e.pointerType === 'mouse' && i !== active && setActive(i)}
              onClick={() => choose(r)}
            >
              <span className="spotlight-icon">{r.icon}</span>
              <span className="min-w-0 truncate">{r.title}</span>
              <small>{r.note ?? r.group}</small>
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <p className="px-5 pb-6 pt-2 text-sm opacity-70">Nothing found. Try “SQL”, “dashboards” or “Uber”.</p>
        )}
      </motion.div>
    </motion.div>
  );
}
