import { useEffect, useState } from 'react';
import Ambient from './components/Ambient.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Hero from './sections/Hero.jsx';
import Story from './sections/Story.jsx';
import Photos from './sections/Photos.jsx';
import Magic from './sections/Magic.jsx';
import Finale from './sections/Finale.jsx';
import { api } from './api.js';

const MENU = {
  brand: 'for mehuu',
  items: [
    { id: 'story', label: 'our story' },
    { id: 'photos', label: 'photos' },
    { id: 'magic', label: 'little things' },
    { id: 'finale', label: 'forever' }
  ]
};

export default function App() {
  const [site, setSite] = useState(null);
  const [memories, setMemories] = useState([]);
  const [frames, setFrames] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api.getSite(), api.getMemories(), api.getPhotos()])
      .then(([siteData, memData, photoData]) => {
        setSite(siteData);
        setMemories(memData);
        setFrames(photoData);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <>
        <Ambient />
        <div className="boot-error">
          <p className="finale__eyebrow">oops</p>
          <p className="boot-error__msg">the machine could not reach the server.</p>
          <p className="boot-error__detail">{error}</p>
        </div>
      </>
    );
  }

  if (!site) {
    return (
      <>
        <Ambient />
        <div className="boot-loading">
          <div className="boot-loading__ring" aria-hidden="true" />
          <p>booting up...</p>
        </div>
      </>
    );
  }

  const { hero, story, photos, magic, storyGen, reasons, chat, finale, footer } = site;

  return (
    <>
      <Ambient />
      <Navbar menu={MENU} />
      <main>
        <Hero hero={hero} />
        <Story story={story} memories={memories} />
        <Photos photos={photos} frames={frames} />
        <Magic magic={magic} storyGen={storyGen} reasons={reasons} chat={chat} />
        <Finale finale={finale} />
      </main>
      <Footer line={footer?.line} />
    </>
  );
}
