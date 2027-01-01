'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { nav } from '@/lib/site';
import { wa } from '@/lib/format';
import { Icon, Logo } from './ui';

// The header is see-through at the top of the page and solid once you scroll or open the menu.
export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false), [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const check = () => setScrolled(scrollY > 24);
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, []);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className={`top${scrolled || open ? ' solid' : ''}`}><div className="wrap">
      <Link className="logo" href="/"><Logo alt="Atlas Uganda Explorers, home" /></Link>
      <button className="menu-btn" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>Menu</button>
      <nav id="menu" aria-label="Main" className={open ? 'open' : ''}>
        {nav.map(([u, t]) => <Link key={u} href={u} aria-current={u === path ? 'page' : undefined} onClick={() => setOpen(false)}>{t}</Link>)}
        <a className="btn dark" href={wa('Hello Atlas Uganda Explorers, I would like to book a tour.')} target="_blank" rel="noopener"><Icon n="chat" />WhatsApp us</a>
      </nav>
    </div></header>
  );
}
