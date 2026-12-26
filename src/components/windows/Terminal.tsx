import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useOS } from '@/hooks/useOS';
import { copyEmail } from '@/lib/actions';
import { jobs, profile, projects, skills } from '@/data/portfolio';
import type { WindowId } from '@/types/os';

interface Line {
  kind: 'comment' | 'command' | 'output';
  text: string;
}

const apps: WindowId[] = ['resume', 'experience', 'projects', 'about', 'contact'];
const contact = [`email     ${profile.email}`, `linkedin  ${profile.handle}`, `github    ${profile.handle}`];

const welcome: Line[] = [
  { kind: 'comment', text: "// Welcome to Nash's Terminal" },
  { kind: 'command', text: 'whoami' },
  { kind: 'output', text: 'nash-dodti @ data-analyst' },
  { kind: 'comment', text: '// Try: help, projects, open resume' },
];

export function Terminal() {
  const { openApp, toggleDark } = useOS();
  const [lines, setLines] = useState(welcome);
  const [value, setValue] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [lines]);

  const answer = (command: string): string[] => {
    const [name, ...rest] = command.toLowerCase().split(/\s+/);
    const target = rest.join(' ');
    switch (name) {
      case 'help':
        return ['whoami    who this is', 'projects  what I have built', 'jobs      where I have worked', 'skills    what I work with', 'contact   how to reach me', 'open ...  open a window, like: open resume', 'email     copy my email', 'dark      switch light or dark', 'date      time in Mumbai', 'clear     start again'];
      case 'whoami':
        return ['nash-dodti @ data-analyst'];
      case 'ls':
        return [apps.join('  ')];
      case 'projects':
        return projects.map((p) => p.title);
      case 'jobs':
      case 'experience':
        return jobs.map((j) => `${j.company}  ${j.role}`);
      case 'skills':
        return [skills.join(', ')];
      case 'contact':
        return contact;
      case 'cat':
        return target === 'contact.txt' ? contact : [`cat: ${target || '?'}: No such file. Try: cat contact.txt`];
      case 'email':
      case 'hire':
        void copyEmail();
        return [profile.email];
      case 'dark':
      case 'light':
        toggleDark();
        return ['Done.'];
      case 'date':
        return [new Date().toLocaleString('en-US', { timeZone: profile.timeZone, dateStyle: 'full', timeStyle: 'short' })];
      case 'open': {
        const app = apps.find((a) => a === target.replace(/^my\s+/, ''));
        if (!app) return [`open: try one of: ${apps.join(', ')}`];
        openApp(app);
        return [`Opening ${app}`];
      }
      case 'sudo':
        return ['Nice try.'];
      default:
        return [`${name}: command not found. Type help.`];
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const command = value.trim();
    setValue('');
    if (!command) return;
    const history = [...past, command];
    setPast(history);
    setAt(history.length);
    if (command.toLowerCase() === 'clear') {
      setLines([]);
      return;
    }
    const output = answer(command).map((text): Line => ({ kind: 'output', text }));
    setLines((prev) => [...prev, { kind: 'command', text: command }, ...output]);
  };

  // Up and Down bring back earlier commands.
  const recall = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const next = Math.min(past.length, Math.max(0, at + (e.key === 'ArrowUp' ? -1 : 1)));
    setAt(next);
    setValue(past[next] ?? '');
  };

  return (
    <section
      className="terminal shell"
      aria-label="Terminal"
      onClick={() => {
        // Leave the text alone if the person is selecting it.
        if (!window.getSelection()?.toString()) input.current?.focus({ preventScroll: true });
      }}
    >
      <div ref={screen} className="shell-screen os-scrollbar" role="log">
        {lines.map((line, i) => (
          <p key={i} className={line.kind === 'comment' ? 'shell-comment' : undefined}>
            {line.kind === 'command' && <span className="terminal-prompt">$ </span>}
            {line.text}
          </p>
        ))}
        <form onSubmit={submit}>
          <span className="terminal-prompt">$ </span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={recall}
            aria-label="Type a command"
            placeholder="help"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
          />
        </form>
      </div>
    </section>
  );
}
