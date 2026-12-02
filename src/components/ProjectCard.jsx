import { ArrowRight, ArrowUpRight, GithubLogo, Plus } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { RevealMask } from './motion/KineticPrimitives';

export default function ProjectCard({ project }) {
  const [title, subtitle] = project.title.split(' — ');
  const source = <a href={project.link} target="_blank" rel="noreferrer" className="project-link"
    aria-label={'View ' + title + ' source on GitHub'}><GithubLogo /> Source <ArrowUpRight /></a>;

  if (!project.image) {
    return <details className="archive-project">
      <summary><span>{title}</span><span className="archive-type micro">{project.category}</span><Plus /></summary>
      <div className="archive-copy"><p>{project.description}</p><p className="tech-list">{project.technologies.join(' · ')}</p>{source}</div>
    </details>;
  }

  return <RevealMask className={'project-feature project-' + project.id}>
    <article>
      <a className="project-image" href={project.docLink || project.link} target={project.docLink ? undefined : '_blank'}
        rel={project.docLink ? undefined : 'noreferrer'} aria-label={'Open ' + title}>
        <img src={project.image} alt={title + (project.docLink ? ' extension icon' : ' interface preview')} loading="lazy" />
        <span className="image-arrow"><ArrowUpRight /></span>
      </a>
      <div className="project-caption"><span className="micro">{project.category}</span>
        <h3>{title}</h3><p>{subtitle}</p>
        <details className="project-details"><summary>Project details <Plus /></summary>
          <p>{project.description}</p><p className="tech-list">{project.technologies.join(' · ')}</p>
        </details>
        <div className="project-actions">
          {project.docLink && <Link className="project-link" to={project.docLink}>Read docs <ArrowRight /></Link>}
          {source}
        </div>
      </div>
    </article>
  </RevealMask>;
}
