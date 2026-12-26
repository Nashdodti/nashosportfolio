import { ChevronRight, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { LargeTitle, Pane } from '@/components/os/WindowChrome';
import { Terminal } from './Terminal';
import { useOS } from '@/hooks/useOS';
import { copyEmail } from '@/lib/actions';
import { profile } from '@/data/portfolio';

const actions = [
  { label: 'Mail', icon: Mail, href: `mailto:${profile.email}` },
  { label: 'LinkedIn', icon: Linkedin, href: profile.linkedin },
  { label: 'GitHub', icon: Github, href: profile.github },
];

/** A contact card, with a working terminal beside it. */
export function ContactContent() {
  const { isPhone } = useOS();

  return (
    <Pane className="contact">
      {isPhone && <LargeTitle>Contact</LargeTitle>}
      <section className="card-side">
        <span className="avatar" aria-hidden>
          N
        </span>
        <h2>{profile.name}</h2>
        <p className="soft">{profile.role}</p>
        <div className="card-actions">
          {actions.map(({ label, icon: Icon, href }) => (
            <a key={label} href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
              <Icon aria-hidden />
              {label}
            </a>
          ))}
        </div>
        <ul className="rows">
          <li>
            <button type="button" className="row" onClick={copyEmail} aria-label={`Copy email address ${profile.email}`}>
              <span className="row-text">
                <small>email</small>
                <strong className="tint">{profile.email}</strong>
              </span>
              <Copy className="row-chevron" aria-hidden />
            </button>
          </li>
          {actions.slice(1).map(({ label, href }) => (
            <li key={label}>
              <a className="row" href={href} target="_blank" rel="noopener noreferrer">
                <span className="row-text">
                  <small>{label}</small>
                  <strong className="tint">{profile.handle}</strong>
                </span>
                <ChevronRight className="row-chevron" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <Terminal />
    </Pane>
  );
}
