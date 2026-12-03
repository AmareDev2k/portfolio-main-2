import { useRef, useState } from 'react';
import { ArrowUpRight, GithubLogo } from '@phosphor-icons/react';
import AsciiDecodePreview from './work/AsciiDecodePreview';

export default function FeaturedProject({ project }) {
  const { title, category, description, previews, repository, year, role, stack, liveStatus } = project;
  const [hoveredUrl, setHoveredUrl] = useState(null);
  const hudRef = useRef(null);

  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !hudRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rawX = e.clientX - rect.left + 48;
    const clampedX = Math.min(rawX, Math.max(16, rect.width - 260));
    const y = Math.max(16, e.clientY - rect.top - 22);
    hudRef.current.style.transform = `translate3d(${clampedX}px, ${y}px, 0)`;
  };

  return (
    <article
      className={'work-entry work-entry-' + project.id}
      aria-labelledby={'work-' + project.id}
      onPointerMove={handlePointerMove}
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
        {previews.map(({ label, url, image, alt, width, height }, previewIdx) => {
          const isHovered = hoveredUrl === url;
          return (
            <div key={url} className="work-preview-depth" data-preview-idx={previewIdx}>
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
            </div>
          );
        })}
      </div>

      {/* Floating Monospace Metadata HUD on desktop hover */}
      <div
        ref={hudRef}
        className={`work-hud-card micro${hoveredUrl ? ' is-visible' : ''}`}
        aria-hidden="true"
      >
        <div className="work-hud-row">
          <span>YEAR</span>
          <strong>{year || '2026'}</strong>
        </div>
        <div className="work-hud-row">
          <span>ROLE</span>
          <strong>{role || 'Full-Stack'}</strong>
        </div>
        <div className="work-hud-row">
          <span>STACK</span>
          <strong>{(stack || []).join(' / ')}</strong>
        </div>
        <div className="work-hud-row work-hud-status">
          <span>LIVE_STATUS</span>
          <strong>{liveStatus || 'LIVE'}</strong>
        </div>
      </div>
    </article>
  );
}
