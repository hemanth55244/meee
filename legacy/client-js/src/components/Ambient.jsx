import { useEffect, useMemo } from 'react';

export default function Ambient() {
  const reduced = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    if (reduced) return;
    const field = document.getElementById('particles');
    if (!field || field.childElementCount > 0) return;
    const glyphs = ['\u2665', '\u2726', '\u00B7', '\u2666'];
    const count = Math.min(26, Math.floor(window.innerWidth / 70));
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      p.textContent = glyphs[i % glyphs.length];
      p.style.left = Math.random() * 100 + '%';
      p.style.fontSize = 10 + Math.random() * 16 + 'px';
      p.style.animationDuration = 9 + Math.random() * 10 + 's';
      p.style.animationDelay = Math.random() * 12 + 's';
      p.style.setProperty('--sway', Math.random() * 60 - 30 + 'px');
      p.style.color = i % 3 === 0 ? 'rgba(255,143,180,0.5)' : 'rgba(255,240,245,0.45)';
      frag.appendChild(p);
    }
    field.appendChild(frag);
  }, [reduced]);

  return (
    <>
      <div className="aurora" aria-hidden="true">
        <div className="aurora__blob aurora__blob--rose" />
        <div className="aurora__blob aurora__blob--mauve" />
        <div className="aurora__blob aurora__blob--blue" />
      </div>
      <div id="particles" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
