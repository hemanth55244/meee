import Reveal from '../components/Reveal.jsx';

export default function Hero({ hero }) {
  return (
    <header className="hero" id="top">
      <div className="hero__inner">
        <Reveal>
          <div className="hero__halo" aria-hidden="true">
            <div className="hero__halo-inner">
              <span className="hero__halo-script">{hero?.halo}</span>
            </div>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="hero__title">{hero?.title}</h1>
        </Reveal>
        <Reveal delay={240}>
          <p className="hero__sub">{hero?.subtitle}</p>
        </Reveal>
        <Reveal delay={360}>
          <p className="hero__date">{hero?.date}</p>
        </Reveal>
        <Reveal delay={480}>
          <div className="hero__cta">
            <a className="btn" href="#story">
              {hero?.cta}
            </a>
          </div>
        </Reveal>
      </div>
      <div className="hero__scroll" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
        scroll
      </div>
    </header>
  );
}
