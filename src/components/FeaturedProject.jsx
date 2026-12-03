import { useState } from 'react';
import { ArrowUpRight, GithubLogo } from '@phosphor-icons/react';
import { RevealMask } from './motion/KineticPrimitives';
import AsciiDecodePreview from './work/AsciiDecodePreview';

export default function FeaturedProject({ project }) {
  const { title, category, description, previews, repository } = project;
  const [hoveredUrl, setHoveredUrl] = useState(null);

  return (
    <article
      className={'work-entry work-entry-' + project.id}
      aria-labelledby={'work-' + project.id}
      onPointerLeave={() => setHoveredUrl(null)}
    >
      <header className="work-entry-heading">
        <div>
          <span className="micro">{category}</span>
          <h3 id={'work-' + project.id}>{title}</h3>
        </div>
        <div className="work-entry-description">
          <p>{description}</p>
          {repository && (
            <a
              className="project-link"
              href={repository}
              target="_blank"
              rel="noreferrer"
              data-cursor="interactive"
            >
              <GithubLogo aria-hidden="true" /> GitHub repository <ArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      </header>

      <div className="work-previews">
        {previews.map(({ label, url, image, alt, width, height }) => {
          const isHovered = hoveredUrl === url;
          return (
            <RevealMask key={url}>
              <a
                className="work-preview"
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={title + ' - ' + label}
                data-cursor="badge"
                data-cursor-label="VIEW"
                data-cursor-tone="lime"
                onMouseEnter={() => setHoveredUrl(url)}
                onMouseLeave={() => setHoveredUrl(null)}
                onFocus={() => setHoveredUrl(url)}
                onBlur={() => setHoveredUrl(null)}
              >
                <figure>
                  <div className="work-preview-image">
                    <AsciiDecodePreview
                      src={image}
                      alt={alt}
                      width={width}
                      height={height}
                      hovered={isHovered}
                    />
                  </div>
                  <figcaption>
                    <span>{label}</span>
                    <ArrowUpRight weight="bold" aria-hidden="true" />
                  </figcaption>
                </figure>
              </a>
            </RevealMask>
          );
        })}
      </div>

    </article>
  );
}
