import { useState } from 'react';
import { Download, Minus, Plus } from 'lucide-react';
import { Pane, ToolbarActions } from '@/components/os/WindowChrome';
import { useOS } from '@/hooks/useOS';
import { awards, education, jobs, profile, skills, summary } from '@/data/portfolio';

const levels = [0.8, 0.9, 1, 1.15, 1.3, 1.5];

/** The resume as a sheet of paper, the way Preview shows a document. */
export function ResumeContent() {
  const { isPhone } = useOS();
  const [level, setLevel] = useState(2);

  return (
    <>
      <ToolbarActions>
        {!isPhone && (
          <div className="tool-group">
            <button type="button" onClick={() => setLevel(level - 1)} disabled={level === 0} aria-label="Zoom out">
              <Minus />
            </button>
            <span aria-live="polite">{Math.round(levels[level] * 100)}%</span>
            <button type="button" onClick={() => setLevel(level + 1)} disabled={level === levels.length - 1} aria-label="Zoom in">
              <Plus />
            </button>
          </div>
        )}
        <a className="tool-button" href={profile.resumePdf} download aria-label="Download resume as PDF">
          <Download />
          {!isPhone && 'Download'}
        </a>
      </ToolbarActions>

      <Pane className="desk">
        <article className="paper" style={{ zoom: isPhone ? undefined : levels[level] }}>
          <header>
            <h2>{profile.name}</h2>
            <p className="paper-role">{profile.role}</p>
            <p className="paper-contact">
              <span>{profile.city}</span>
              <span>{profile.phone}</span>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                linkedin.com/in/{profile.handle}
              </a>
            </p>
          </header>

          <section>
            <h3>Summary</h3>
            <ul>
              {summary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>

          <section>
            <h3>Experience</h3>
            {jobs.map((job) => (
              <div key={job.id} className="paper-item">
                <p className="paper-line">
                  <strong>{job.company}</strong>
                  <span>{job.period}</span>
                </p>
                <p className="paper-sub">
                  {job.role}, {job.location}
                </p>
                <ul>
                  {job.achievements.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section>
            <h3>Technical Skills</h3>
            <p>{skills.join(', ')}</p>
          </section>

          <section>
            <h3>Education</h3>
            {education.map((e) => (
              <div key={e.title} className="paper-item">
                <p className="paper-line">
                  <strong>{e.title}</strong>
                  <span>{e.note}</span>
                </p>
                <p className="paper-sub">{e.place}</p>
              </div>
            ))}
          </section>

          <section>
            <h3>Certifications &amp; Awards</h3>
            <ul>
              {awards.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        </article>
      </Pane>
    </>
  );
}
