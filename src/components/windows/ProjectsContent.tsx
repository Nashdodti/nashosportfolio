import { LargeTitle, SplitView } from '@/components/os/WindowChrome';
import { ProjectIcon } from '@/components/os/icons/TileIcons';
import { ListRow } from './ListRow';
import { useOS } from '@/hooks/useOS';
import { projects, type Project } from '@/data/portfolio';

export function ProjectsContent() {
  const { isPhone, detail, showItem } = useOS();
  const openId = detail.projects ?? (isPhone ? null : projects[0].id);
  const project = projects.find((p) => p.id === openId);
  const [first, ...rest] = projects;

  return (
    <SplitView
      detailKey={openId}
      onBack={() => showItem('projects', null)}
      list={
        isPhone ? (
          <>
            <LargeTitle>Projects</LargeTitle>
            <button type="button" className="feature" onClick={() => showItem('projects', first.id)}>
              <img src={first.image} alt="" width={1104} height={690} />
              <span className="feature-text">
                <span className="row-icon">
                  <ProjectIcon project={first} />
                </span>
                <span className="row-text">
                  <strong>{first.title}</strong>
                  <small>{first.category}</small>
                </span>
              </span>
            </button>
            <ul className="rows">
              {rest.map((p) => (
                <ListRow key={p.id} icon={<ProjectIcon project={p} />} title={p.title} note={p.category} onClick={() => showItem('projects', p.id)} />
              ))}
            </ul>
          </>
        ) : (
          <ul className="rows">
            {projects.map((p) => (
              <ListRow
                key={p.id}
                icon={<ProjectIcon project={p} />}
                title={p.title}
                note={p.category}
                selected={p.id === openId}
                onClick={() => showItem('projects', p.id)}
              />
            ))}
          </ul>
        )
      }
      detail={project ? <ProjectPage project={project} /> : null}
    />
  );
}

/** Laid out like a page in an app store. */
function ProjectPage({ project }: { project: Project }) {
  const panels = [
    { title: 'Problem', text: project.problem },
    { title: 'Approach', text: project.approach },
    { title: 'Results', text: project.stat?.label ?? project.results, stat: project.stat?.value },
  ];

  return (
    <article className="page">
      <header className="page-head">
        <span className="page-icon">
          <ProjectIcon project={project} />
        </span>
        <div className="min-w-0 flex-1">
          <h2>{project.title}</h2>
          <p className="soft text-[15px]">{project.category}</p>
          {project.link && (
            <a className="pill" href={project.link} target="_blank" rel="noopener noreferrer">
              Open
            </a>
          )}
        </div>
      </header>

      {project.image && (
        <a className="shot" href={project.link} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden>
          <img src={project.image} alt="" width={1104} height={690} />
        </a>
      )}

      <div className="panels" data-no-swipe>
        {panels.map((panel) => (
          <section key={panel.title} style={{ backgroundImage: `linear-gradient(165deg, ${project.color})` }}>
            <h3>{panel.title}</h3>
            {panel.stat && <p className="panel-stat">{panel.stat}</p>}
            <p>{panel.text}</p>
          </section>
        ))}
      </div>

      <h3 className="section-title">Information</h3>
      <dl className="facts">
        <div>
          <dt>Category</dt>
          <dd>{project.category}</dd>
        </div>
        <div>
          <dt>Built with</dt>
          <dd>{project.tools.join(', ')}</dd>
        </div>
        {project.link && (
          <div>
            <dt>Website</dt>
            <dd>
              <a href={project.link} target="_blank" rel="noopener noreferrer">
                {new URL(project.link).host}
              </a>
            </dd>
          </div>
        )}
      </dl>
    </article>
  );
}
