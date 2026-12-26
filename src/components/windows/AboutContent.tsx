import { Award, MapPin, Rocket, TrendingUp } from 'lucide-react';
import { LargeTitle, Pane } from '@/components/os/WindowChrome';
import { ClockWidget } from './ClockWidget';
import { useOS } from '@/hooks/useOS';
import { about, awards, profile, summary, testimonial } from '@/data/portfolio';

const driveIcons = [Rocket, TrendingUp];

/** About Nash, as a page of widgets. */
export function AboutContent() {
  const { isPhone, openApp } = useOS();

  return (
    <Pane className="board">
      {isPhone && <LargeTitle>About Me</LargeTitle>}
      <div className="widgets">
        <section className="widget span-2 widget-me">
          <span className="avatar" aria-hidden>
            N
          </span>
          <div>
            <h2>{profile.name}</h2>
            <p>{profile.role}</p>
            <p className="soft flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden /> {profile.city}, {profile.country}
            </p>
          </div>
        </section>

        <ClockWidget />

        <section className="widget widget-award">
          <Award className="h-6 w-6" aria-hidden />
          <p>
            <strong>{awards[1]}</strong>
            Top Indian startups to present at Pride of India (ISC) 2023
          </p>
        </section>

        <section className="widget span-2">
          <h3>My Story</h3>
          <p>{summary[0]}</p>
          <p className="mt-2.5">{about.toolkit}</p>
          <p className="mt-2.5">{summary[1]}</p>
        </section>

        <div className="span-2 drives">
          {about.drives.map((d, i) => {
            const Icon = driveIcons[i];
            return (
              <button type="button" key={d.title} className="widget" onClick={() => openApp(i === 0 ? 'projects' : 'experience')}>
                <Icon className="h-6 w-6" aria-hidden />
                <span>
                  <strong>{d.title}</strong>
                  {d.text}
                </span>
              </button>
            );
          })}
        </div>

        <section className="widget span-4 widget-fun">
          <div>
            <h3>When I'm Not Working</h3>
            <p>{about.offDuty}</p>
          </div>
          <ul>
            {about.interests.map((i) => (
              <li key={i.label}>
                <span aria-hidden>{i.emoji}</span>
                {i.label}
              </li>
            ))}
          </ul>
        </section>

        <figure className="widget span-4 widget-quote">
          <blockquote>“{testimonial.quote}”</blockquote>
          <figcaption>
            <strong>{testimonial.name}</strong>
            <span className="soft">{testimonial.title}</span>
          </figcaption>
        </figure>
      </div>
    </Pane>
  );
}
