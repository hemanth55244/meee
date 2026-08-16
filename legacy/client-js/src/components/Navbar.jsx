import { useEffect, useState } from 'react';

export default function Navbar({ menu }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <button className="navbar__brand" onClick={() => go('top')} aria-label="Back to top">
        <span className="navbar__heart" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
            <path d="M12 21s-7.5-4.9-9.7-9.4C.7 8.4 2.6 4.9 6 4.9c2 0 3.4 1 4.3 2.5l1.7 2.8 1.7-2.8c.9-1.5 2.3-2.5 4.3-2.5 3.4 0 5.3 3.5 3.7 6.7C19.5 16.1 12 21 12 21z" />
          </svg>
        </span>
        <span className="navbar__title">{menu?.brand || 'for mehuu'}</span>
      </button>

      <ul className={`navbar__links ${open ? 'navbar__links--open' : ''}`}>
        {(menu?.items || []).map((item) => (
          <li key={item.id}>
            <button className="navbar__link" onClick={() => go(item.id)}>
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      <button
        className="navbar__toggle"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
        <span />
      </button>
    </nav>
  );
}
