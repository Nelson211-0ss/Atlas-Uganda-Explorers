'use client';
import { useEffect, useRef, useState } from 'react';

// Shows one place at a time. A link such as /#busowoko-falls opens on that place. Without scripts every place is listed.
export function River({ stops, panels }: { stops: { id: string; name: string; count: string }[]; panels: Record<string, React.ReactNode> }) {
  const [open, setOpen] = useState('source-of-the-nile');
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const linked = () => {
      const id = location.hash.slice(1);
      if (stops.some((s) => s.id === id)) { setOpen(id); box.current?.scrollIntoView(); }
    };
    linked();
    addEventListener('hashchange', linked);
    return () => removeEventListener('hashchange', linked);
  }, [stops]);
  return (
    <section className="river band" id="river" ref={box}><div className="wrap">
      <div><h2>Follow the river</h2><p className="lead">Our trips stop along the Nile from the lake to the falls. Choose a place to see which trips go there.</p>
        <div className="stops"><svg viewBox="0 0 120 480" aria-hidden="true">{[0, -13, -4, 6, 14].map((x, i) => <path key={x} className={i ? 'flow' : undefined} transform={i ? `translate(${x})` : undefined} d="M60 0C60 18 35 28 35 48S85 124 85 144 35 220 35 240 85 316 85 336 35 412 35 432 52 468 56 480" />)}</svg>
          {stops.map((s) => <a key={s.id} href={`#${s.id}`} aria-current={s.id === open || undefined} onClick={(e) => { e.preventDefault(); setOpen(s.id); }}><b>{s.name}</b><span>{s.count}</span></a>)}</div></div>
      <div className="panels">{stops.map((s) => <article key={s.id} id={s.id} className={s.id === open ? 'on' : ''}>{panels[s.id]}</article>)}</div>
    </div></section>
  );
}
