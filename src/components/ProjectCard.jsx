import { useState } from 'react';
import { ArrowRight, ArrowUpRight, GithubLogo, Plus } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';

/**
 * Interactive kinetic archive card:
 * - At rest: dark surface with subtle border and muted index number (`01`..`06`)
 * - On hover: instant high-contrast electric-lime (#D2FF00) inversion with pitch-black ink,
 *   revealing tech-stack pill tags and triggering the dark `"EXPLORE"` custom cursor badge.
 */
export default function ProjectCard({ project, index = 0 }) {
  const [expanded, setExpanded] = useState(false);
  const [title] = project.title.split(' — ');
  const indexLabel = String(index + 1).padStart(2, '0');
  const colSide = index % 2 === 0 ? 'left' : 'right';

  return (
    <article
      className={`kinetic-project-card${expanded ? ' is-expanded' : ''}`}
      data-col={colSide}
      data-row={Math.floor(index / 2)}
      data-cursor="badge"
      data-cursor-label="EXPLORE"
      data-cursor-tone="dark"
    >
      <button
        type="button"
        className="kinetic-card-trigger"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <div className="kinetic-card-top kinetic-card-follow">
          <span className="kinetic-card-index">{indexLabel}</span>
          <div className="kinetic-card-badges">
            {project.badge && <span className="kinetic-new-pill micro">{project.badge}</span>}
            <span className="kinetic-card-category micro">{project.category}</span>
            <Plus className="kinetic-card-plus" aria-hidden="true" />
          </div>
        </div>

        <h3 className="kinetic-card-title">{title}</h3>

        <ul className="kinetic-card-pills kinetic-card-follow" aria-label="Technologies">
          {project.technologies.slice(0, 4).map((tech) => (
            <li key={tech} className="kinetic-tech-pill micro">
              {tech}
            </li>
          ))}
        </ul>
      </button>

      {expanded && (
        <div className="kinetic-card-body">
          <p>{project.description}</p>
          <p className="kinetic-card-all-tech micro">{project.technologies.join(' / ')}</p>
        </div>
      )}

      <div className="kinetic-card-actions kinetic-card-follow">
        {project.docLink && (
          <Link className="kinetic-action-link" to={project.docLink} data-cursor="interactive">
            Read docs <ArrowRight aria-hidden="true" />
          </Link>
        )}
        <a
          className="kinetic-action-link"
          href={project.link}
          target="_blank"
          rel="noreferrer"
          aria-label={'View ' + title + ' source on GitHub'}
          data-cursor="interactive"
        >
          <GithubLogo aria-hidden="true" /> Source <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
