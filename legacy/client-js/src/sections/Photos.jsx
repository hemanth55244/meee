import Reveal from '../components/Reveal.jsx';

export default function Photos({ photos, frames }) {
  const list = Array.isArray(frames) && frames.length ? frames : photos?.frames || [];

  return (
    <section id="photos" className="section" aria-label="Our photos">
      <p className="eyebrow">
        <Reveal>{photos?.eyebrow}</Reveal>
      </p>
      <Reveal delay={90}>
        <h2 className="script-title">{photos?.title}</h2>
      </Reveal>
      <Reveal delay={180}>
        <p className="section-sub">{photos?.subtitle}</p>
      </Reveal>

      <div className="photo-grid">
        {list.map((frame, i) => (
          <Reveal key={frame._id || i} delay={(i % 4) * 80}>
            <figure
              className={`photo ${frame.pinned ? 'photo--pinned' : ''}`}
              style={{ '--tilt': `${(i % 2 === 0 ? 1 : -1) * (1.5 + (i % 3))}deg` }}
            >
              {frame.source ? (
                <img className="photo__img" src={frame.source} alt={frame.caption || frame.file} loading="lazy" />
              ) : (
                <div className="photo__frame">{frame.caption ? 'your photo here' : 'add a photo'}</div>
              )}
              <figcaption className="photo__caption">{frame.caption}</figcaption>
              <p className="photo__file">{frame.file}</p>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
