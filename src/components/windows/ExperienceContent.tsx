import { LargeTitle, SplitView } from '@/components/os/WindowChrome';
import { Monogram } from '@/components/os/icons/TileIcons';
import { ListRow } from './ListRow';
import { useOS } from '@/hooks/useOS';
import { jobs, type Job } from '@/data/portfolio';

export function ExperienceContent() {
  const { isPhone, detail, showItem } = useOS();
  const openId = detail.experience ?? (isPhone ? null : jobs[0].id);
  const job = jobs.find((j) => j.id === openId);

  return (
    <SplitView
      detailKey={openId}
      onBack={() => showItem('experience', null)}
      list={
        <>
          {isPhone && <LargeTitle>Experience</LargeTitle>}
          <ul className="rows">
            {jobs.map((j) => (
              <ListRow
                key={j.id}
                icon={<Monogram name={j.company} color={j.color} />}
                title={j.company}
                note={j.role}
                extra={isPhone ? j.period : undefined}
                selected={!isPhone && j.id === openId}
                onClick={() => showItem('experience', j.id)}
              />
            ))}
          </ul>
        </>
      }
      detail={job ? <JobPage job={job} /> : null}
    />
  );
}

function JobPage({ job }: { job: Job }) {
  return (
    <article className="page">
      <header className="page-head">
        <span className="page-icon">
          <Monogram name={job.company} color={job.color} />
        </span>
        <div className="min-w-0">
          <h2>{job.company}</h2>
          <p className="text-[15px] font-medium">{job.role}</p>
          <p className="soft text-sm">{job.location}</p>
          <p className="soft text-sm">{job.period}</p>
        </div>
      </header>

      {job.metrics.length > 0 ? (
        <dl className="metrics">
          {job.metrics.map((m) => (
            <div key={m.label}>
              <dd>{m.value}</dd>
              <dt>{m.label}</dt>
            </div>
          ))}
        </dl>
      ) : (
        <p className="callout">{job.impact}</p>
      )}

      <ul className="points">
        {job.achievements.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </article>
  );
}
