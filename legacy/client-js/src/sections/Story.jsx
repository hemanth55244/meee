import Reveal from '../components/Reveal.jsx';

export default function Story({ story, memories }) {
  const entries = Array.isArray(memories) && memories.length ? memories : story?.entries || [];
  const glow = story?.glowDate && story?.glowText ? { date: story.glowDate, text: story.glowText } : null;

  return (
    <section id="story" className="section" aria-label="Our story">
      <p className="eyebrow reveal">
        <Reveal>{story?.eyebrow}</Reveal>
      </p>
      <Reveal delay={90}>
        <h2 className="script-title">{story?.title}</h2>
      </Reveal>
      <Reveal delay={180}>
        <p className="section-sub">{story?.subtitle}</p>
      </Reveal>

      <div className="timeline">
        {entries.map((entry, i) => (
          <Reveal key={entry._id || i} delay={(i % 3) * 90}>
            <div className="timeline__entry">
              <span className="timeline__dot" aria-hidden="true" />
              <p className="timeline__date">{entry.date}</p>
              <p className="timeline__file">{entry.file}</p>
              <p className="timeline__body">{entry.body}</p>
            </div>
          </Reveal>
        ))}
      </div>

      {glow && (
        <Reveal delay={120}>
          <div className="timeline__card glass">
            <p className="timeline__card-date">{glow.date}</p>
            <p className="timeline__card-text">{glow.text}</p>
          </div>
        </Reveal>
      )}
    </section>
  );
}
