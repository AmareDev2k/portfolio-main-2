import { ArrowUpRight, GithubLogo } from '@phosphor-icons/react';
import { RevealMask } from './motion/KineticPrimitives';

export default function FeaturedProject({ project }) {
  const { title, category, description, previews, repository } = project;

  return (
    <article className={'work-entry work-entry-' + project.id} aria-labelledby={'work-' + project.id}>
      <header className="work-entry-heading">
        <div>
          <span className="micro">{category}</span>
          <h3 id={'work-' + project.id}>{title}</h3>
        </div>
        <div className="work-entry-description">
          <p>{description}</p>
          {repository && (
            <a className="project-link" href={repository} target="_blank" rel="noreferrer">
              <GithubLogo aria-hidden="true" /> GitHub repository <ArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      </header>
      <div className="work-previews">
        {previews.map(({ label, url, image, alt, width, height }) => (
          <RevealMask key={url}>
            <a className="work-preview" href={url} target="_blank" rel="noreferrer" aria-label={title + ' — ' + label}>
              <figure>
                <div className="work-preview-image">
                  <img src={image} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
                </div>
                <figcaption><span>{label}</span><ArrowUpRight weight="bold" aria-hidden="true" /></figcaption>
              </figure>
            </a>
          </RevealMask>
        ))}
      </div>
    </article>
  );
}
