import Reveal from '../components/Reveal.jsx';

export default function Finale({ finale }) {
  return (
    <section id="finale" className="finale" aria-label="Finale">
      <div>
        <Reveal>
          <p className="finale__eyebrow">{finale?.eyebrow}</p>
        </Reveal>
        <Reveal delay={300}>
          <p className="finale__line">{finale?.line}</p>
        </Reveal>
        <Reveal delay={600}>
          <p className="finale__reboot">{finale?.reboot}</p>
        </Reveal>
      </div>
    </section>
  );
}
