import { ArrowRight, ArrowUpRight, GithubLogo, Plus } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';

export default function ProjectCard({ project }) {
  const [title] = project.title.split(' — ');

  return (
    <details className="archive-project">
      <summary>
        <span>{title}</span>
        <span className="archive-type micro">{project.category}</span>
        <Plus aria-hidden="true" />
      </summary>
      <div className="archive-copy">
        <p>{project.description}</p>
        <p className="tech-list">{project.technologies.join(' · ')}</p>
        <div className="project-actions">
          {project.docLink && <Link className="project-link" to={project.docLink}>Read docs <ArrowRight aria-hidden="true" /></Link>}
          <a className="project-link" href={project.link} target="_blank" rel="noreferrer" aria-label={'View ' + title + ' source on GitHub'}>
            <GithubLogo aria-hidden="true" /> Source <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </details>
  );
}
