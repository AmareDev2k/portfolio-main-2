import logoSprite from '../../../assets/technology-logos.svg';

export default function LogoMarquee({ logos }) {
  return (
    <div id="tech-logos" className="tool-ticker" role="region" aria-label="Technology stack" tabIndex={0}>
      <div className="logo-track">
        {[false, true].map(duplicate => (
          <ul key={String(duplicate)} className="logo-set" aria-hidden={duplicate || undefined}>
            {logos.map(name => (
              <li key={name} className="tech-logo" title={name}>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <use href={logoSprite + '#' + name.toLowerCase().replaceAll(' ', '')} />
                </svg>
                <span className="sr-only">{name}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
